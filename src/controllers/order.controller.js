import mongoose from "mongoose";
import { OrderModel, ORDER_STATUSES } from "../models/order.model.js";
import { productModel } from "../models/products.models.js";
import { decodeToken } from "../helpers/jwt.js";

function generateOrderNumber() {
  const now = new Date();
  const datePart = `${now.getFullYear().toString().slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `VB-${datePart}-${randomPart}`;
}

export async function createOrder(req, res) {
  try {
    const {
      customer,
      paymentMethod,
      paymentProofUrl,
      paymentReference,
      shippingOption = "bogota_local",
      requiresInvoice = false,
      items,
    } = req.body;

    if (!customer?.name || !customer?.phone || !customer?.cityNeighborhood || !customer?.address) {
      return res.status(400).json({
        ok: false,
        msg: "Completa todos los datos de envío (nombre, teléfono, ciudad/barrio y dirección).",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        ok: false,
        msg: "El carrito está vacío.",
      });
    }

    const orderItems = [];
    let subtotalSum = 0;

    for (const reqItem of items) {
      const productId = reqItem.productId || reqItem._id;
      const quantity = Number(reqItem.quantity);

      if (!mongoose.isValidObjectId(productId) || Number.isNaN(quantity) || quantity < 1) {
        return res.status(400).json({
          ok: false,
          msg: "Producto o cantidad inválida en el pedido.",
        });
      }

      const dbProduct = await productModel.findById(productId);
      if (!dbProduct) {
        return res.status(404).json({
          ok: false,
          msg: "Uno de los productos ya no está disponible.",
        });
      }

      if (dbProduct.stock < quantity) {
        return res.status(400).json({
          ok: false,
          msg: `Stock insuficiente para ${dbProduct.name}. Disponible: ${dbProduct.stock}`,
        });
      }

      const matchedPresentation = reqItem.presentationLabel
        ? (dbProduct.presentations || []).find(
            (pr) => pr.label === reqItem.presentationLabel
          )
        : null;

      const unitPrice = matchedPresentation
        ? Number(matchedPresentation.price)
        : Number(dbProduct.price);
      const itemSubtotal = unitPrice * quantity;
      subtotalSum += itemSubtotal;

      orderItems.push({
        productId: dbProduct._id,
        name: dbProduct.name,
        sku: dbProduct.sku,
        brand: dbProduct.brand,
        presentationLabel: matchedPresentation?.label || "",
        image: dbProduct.images?.[0] || dbProduct.image || "",
        quantity,
        unitPrice,
        subtotal: itemSubtotal,
      });
    }

    let shippingCost = 0;
    if (shippingOption === "bogota_local") {
      shippingCost = subtotalSum >= 120000 ? 0 : 8000;
    } else if (shippingOption === "bogota_pickup") {
      shippingCost = 0;
    } else if (shippingOption === "nacional") {
      shippingCost = 28000;
    }

    const total = subtotalSum + shippingCost;

    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      const decoded = decodeToken(authHeader.split(" ")[1]);
      if (decoded.ok && decoded.payload?.id) {
        userId = decoded.payload.id;
      }
    }

    const order = await OrderModel.create({
      orderNumber: generateOrderNumber(),
      userId,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        cityNeighborhood: customer.cityNeighborhood.trim(),
        address: customer.address.trim(),
        notes: customer.notes?.trim() || "",
      },
      paymentMethod,
      paymentProofUrl: paymentProofUrl || "",
      paymentReference: paymentReference || "",
      items: orderItems,
      subtotal: subtotalSum,
      shippingOption,
      shippingCost,
      requiresInvoice: Boolean(requiresInvoice),
      total,
      status: "Pendiente de confirmación",
      stockDeducted: false,
    });

    return res.status(201).json({ ok: true, order });
  } catch (error) {
    console.error("Error al crear pedido:", error);
    return res.status(400).json({
      ok: false,
      msg: error.message || "Error al registrar el pedido",
    });
  }
}

export async function getOrders(req, res) {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && ORDER_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (search) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { orderNumber: regex },
        { "customer.name": regex },
        { "customer.phone": regex },
        { paymentReference: regex },
      ];
    }

    const orders = await OrderModel.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ ok: true, total: orders.length, orders });
  } catch (error) {
    console.error("Error al listar pedidos:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}

export async function getMyOrders(req, res) {
  try {
    const orders = await OrderModel.find({ userId: req.userId }).sort({
      createdAt: -1,
    });
    return res.status(200).json({ ok: true, total: orders.length, orders });
  } catch (error) {
    console.error("Error al listar mis pedidos:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}

export async function getOrderById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ ok: false, msg: "ID de pedido inválido" });
    }
    const order = await OrderModel.findById(id);
    if (!order) {
      return res.status(404).json({ ok: false, msg: "Pedido no encontrado" });
    }
    return res.status(200).json({ ok: true, order });
  } catch (error) {
    return res.status(500).json({ ok: false, msg: "Error interno" });
  }
}

export async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ ok: false, msg: "ID de pedido inválido" });
    }
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ ok: false, msg: "Estado de pedido inválido" });
    }

    const order = await OrderModel.findById(id);
    if (!order) {
      return res.status(404).json({ ok: false, msg: "Pedido no encontrado" });
    }

    const shouldDeduct =
      ["Confirmado", "Enviado", "Entregado"].includes(status) &&
      !order.stockDeducted;

    if (shouldDeduct) {
      for (const item of order.items) {
        const updated = await productModel.findOneAndUpdate(
          { _id: item.productId, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true }
        );
        if (!updated) {
          return res.status(400).json({
            ok: false,
            msg: `Stock insuficiente para confirmar el producto ${item.name} (${item.sku}).`,
          });
        }
      }
      order.stockDeducted = true;
    } else if (status === "Cancelado" && order.stockDeducted) {
      for (const item of order.items) {
        await productModel.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
      order.stockDeducted = false;
    }

    order.status = status;
    await order.save();

    return res.status(200).json({ ok: true, order });
  } catch (error) {
    console.error("Error al actualizar estado de pedido:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}

export async function getDashboardMetrics(req, res) {
  try {
    const [
      totalProducts,
      lowStockProducts,
      outOfStockProducts,
      totalOrders,
      pendingOrders,
      confirmedSales,
    ] = await Promise.all([
      productModel.countDocuments({ active: { $ne: false } }),
      productModel.countDocuments({
        active: { $ne: false },
        $expr: { $lte: ["$stock", "$lowStockThreshold"] },
      }),
      productModel.countDocuments({ active: { $ne: false }, stock: 0 }),
      OrderModel.countDocuments(),
      OrderModel.countDocuments({ status: "Pendiente de confirmación" }),
      OrderModel.aggregate([
        { $match: { status: { $in: ["Confirmado", "Enviado", "Entregado"] } } },
        { $group: { _id: null, revenue: { $sum: "$total" }, count: { $sum: 1 } } },
      ]),
    ]);

    const revenue = confirmedSales[0]?.revenue || 0;
    const confirmedCount = confirmedSales[0]?.count || 0;

    return res.status(200).json({
      ok: true,
      metrics: {
        totalProducts,
        lowStockProducts,
        outOfStockProducts,
        totalOrders,
        pendingOrders,
        confirmedCount,
        revenue,
      },
    });
  } catch (error) {
    console.error("Error al obtener métricas:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}
