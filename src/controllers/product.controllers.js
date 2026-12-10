import mongoose from "mongoose";
import { productModel } from "../models/products.models.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeProductPayload(rawData) {
  const data = { ...rawData };

  if (data.price !== undefined) data.price = Number(data.price);
  if (data.stock !== undefined) data.stock = Number(data.stock);
  if (data.lowStockThreshold !== undefined) {
    data.lowStockThreshold = Number(data.lowStockThreshold);
  }

  if (typeof data.compatibility === "string") {
    data.compatibility = data.compatibility
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (typeof data.images === "string") {
    data.images = data.images
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (Array.isArray(data.images) && data.images.length > 0 && !data.image) {
    data.image = data.images[0];
  } else if (data.image && (!Array.isArray(data.images) || data.images.length === 0)) {
    data.images = [data.image];
  }

  return data;
}

export async function getproduct(req, res) {
  try {
    const {
      businessLine,
      brand,
      category,
      viscosity,
      bike,
      search,
      lowStock,
      includeInactive,
    } = req.query;

    const filter = {};

    if (includeInactive !== "true") {
      filter.active = { $ne: false };
    }

    if (businessLine) {
      filter.businessLine = businessLine;
    }

    if (brand) {
      filter.brand = { $regex: `^${escapeRegex(brand)}$`, $options: "i" };
    }

    if (category) {
      filter.category = { $regex: `^${escapeRegex(category)}$`, $options: "i" };
    }

    if (viscosity) {
      filter.viscosityOrSpec = {
        $regex: escapeRegex(viscosity),
        $options: "i",
      };
    }

    if (bike) {
      filter.compatibility = {
        $elemMatch: { $regex: escapeRegex(bike), $options: "i" },
      };
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { name: regex },
        { sku: regex },
        { brand: regex },
        { category: regex },
        { viscosityOrSpec: regex },
        { compatibility: regex },
        { description: regex },
      ];
    }

    if (lowStock === "true") {
      filter.$expr = { $lte: ["$stock", "$lowStockThreshold"] };
    }

    const products = await productModel.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ ok: true, total: products.length, products });
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}

export async function getFilterOptions(req, res) {
  try {
    const activeProducts = await productModel
      .find({ active: { $ne: false } })
      .select("brand category viscosityOrSpec compatibility");

    const brands = [...new Set(activeProducts.map((p) => p.brand).filter(Boolean))].sort();
    const categories = [
      ...new Set(activeProducts.map((p) => p.category).filter(Boolean)),
    ].sort();
    const viscosities = [
      ...new Set(
        activeProducts
          .map((p) => p.viscosityOrSpec)
          .filter((v) => v && v !== "N/A")
      ),
    ].sort();
    const bikes = [
      ...new Set(
        activeProducts.flatMap((p) => p.compatibility || []).filter(Boolean)
      ),
    ].sort();

    return res.status(200).json({
      ok: true,
      filters: { brands, categories, viscosities, bikes },
    });
  } catch (error) {
    console.error("Error al obtener filtros:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}

export async function getProductsByCategory(req, res) {
  try {
    const { category } = req.params;
    const products = await productModel.find({
      category: { $regex: `^${escapeRegex(category)}$`, $options: "i" },
      active: { $ne: false },
    });

    return res.status(200).json({ ok: true, products });
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}

export const getProductsByUser = async (req, res) => {
  try {
    const userId = req.userId;
    const products = await productModel.find({ userId }).sort({ createdAt: -1 });

    return res.json({
      ok: true,
      total: products.length,
      products,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, msg: "Error interno" });
  }
};

export async function getproductById(req, res) {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ ok: false, msg: "ID de producto inválido" });
    }
    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({ ok: false, msg: "Producto no encontrado" });
    }

    return res.status(200).json({ ok: true, product });
  } catch (error) {
    return res.status(500).json({ ok: false, msg: "Error interno" });
  }
}

export async function createProduct(req, res) {
  try {
    const data = normalizeProductPayload(req.body);
    data.userId = req.userId;

    const existingSku = await productModel.findOne({
      sku: String(data.sku || "").toUpperCase().trim(),
    });
    if (existingSku) {
      return res.status(400).json({
        ok: false,
        msg: `Ya existe un producto con el SKU ${data.sku}`,
      });
    }

    const product = await productModel.create(data);
    return res.status(201).json({ ok: true, product });
  } catch (error) {
    console.error("Error al crear producto:", error);
    return res.status(400).json({
      ok: false,
      msg: error.message || "Error al crear producto",
    });
  }
}

export async function updateProduct(req, res) {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ ok: false, msg: "ID de producto inválido" });
    }

    const data = normalizeProductPayload(req.body);
    const productUpdate = await productModel.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!productUpdate) {
      return res.status(404).json({ ok: false, msg: "Producto no encontrado" });
    }
    return res.status(200).json({ ok: true, product: productUpdate, productUptade: productUpdate });
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return res.status(400).json({
      ok: false,
      msg: error.message || "Error al actualizar producto",
    });
  }
}

export async function quickUpdateInventory(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }

    const updateFields = {};
    if (req.body.price !== undefined) {
      const price = Number(req.body.price);
      if (Number.isNaN(price) || price < 0) {
        return res.status(400).json({ ok: false, msg: "Precio inválido" });
      }
      updateFields.price = price;
    }
    if (req.body.stock !== undefined) {
      const stock = Number(req.body.stock);
      if (Number.isNaN(stock) || stock < 0) {
        return res.status(400).json({ ok: false, msg: "Stock inválido" });
      }
      updateFields.stock = stock;
    }
    if (req.body.active !== undefined) {
      updateFields.active = Boolean(req.body.active);
    }

    const product = await productModel.findByIdAndUpdate(id, updateFields, {
      new: true,
    });
    if (!product) {
      return res.status(404).json({ ok: false, msg: "Producto no encontrado" });
    }

    return res.status(200).json({ ok: true, product });
  } catch (error) {
    console.error("Error en actualización rápida:", error);
    return res.status(500).json({ ok: false, msg: "Error interno" });
  }
}

export async function deleteProduct(req, res) {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }
    const deletedProducts = await productModel.findByIdAndDelete(id);
    if (!deletedProducts) {
      return res.status(404).json({ ok: false, msg: "Producto no encontrado" });
    }

    return res.status(200).json({ ok: true, msg: "Producto eliminado" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, msg: "Error interno" });
  }
}
