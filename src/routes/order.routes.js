import express from "express";
import {
  createOrder,
  getDashboardMetrics,
  getMyOrders,
  getOrderById,
  getOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import { requireRole, validarToken } from "../middlewares/auth.js";

const routerOrders = express.Router();

// Checkout público (opcionalmente autenticado para vincular userId)
routerOrders.post("/", createOrder);

// Historial de pedidos del cliente autenticado
routerOrders.get("/my-orders", validarToken, getMyOrders);

// Gestión administrativa exclusiva para admin
routerOrders.get("/", validarToken, requireRole("admin"), getOrders);
routerOrders.get("/metrics", validarToken, requireRole("admin"), getDashboardMetrics);
routerOrders.get("/:id", validarToken, requireRole("admin"), getOrderById);
routerOrders.patch("/:id/status", validarToken, requireRole("admin"), updateOrderStatus);

export default routerOrders;
