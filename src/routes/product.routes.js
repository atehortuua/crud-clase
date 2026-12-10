import express from "express";
import {
  createProduct,
  deleteProduct,
  getFilterOptions,
  getproduct,
  getproductById,
  getProductsByCategory,
  getProductsByUser,
  quickUpdateInventory,
  updateProduct,
} from "../controllers/product.controllers.js";
import { requireRole, validarToken } from "../middlewares/auth.js";

const routerProduct = express.Router();

routerProduct.get("/product", getproduct);
routerProduct.get("/filters", getFilterOptions);
routerProduct.get("/product/category/:category", getProductsByCategory);
routerProduct.get("/productByUser", validarToken, getProductsByUser);
routerProduct.get("/product/:id", getproductById);

routerProduct.post(
  "/createProduct",
  validarToken,
  requireRole("admin"),
  createProduct
);
routerProduct.put(
  "/updateProduct/:id",
  validarToken,
  requireRole("admin"),
  updateProduct
);
routerProduct.patch(
  "/quickInventory/:id",
  validarToken,
  requireRole("admin"),
  quickUpdateInventory
);
routerProduct.delete(
  "/deleteProduct/:id",
  validarToken,
  requireRole("admin"),
  deleteProduct
);

export default routerProduct;
