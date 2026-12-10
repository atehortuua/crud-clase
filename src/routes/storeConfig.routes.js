import express from "express";
import {
  getStoreConfig,
  updateStoreConfig,
} from "../controllers/storeConfig.controller.js";
import { requireRole, validarToken } from "../middlewares/auth.js";

const routerStoreConfig = express.Router();

routerStoreConfig.get("/", getStoreConfig);
routerStoreConfig.put(
  "/",
  validarToken,
  requireRole("admin"),
  updateStoreConfig
);

export default routerStoreConfig;
