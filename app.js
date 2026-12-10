import express from "express";
import { connectDB } from "./src/config/db-config.js";
import dotenv from "dotenv";
import cors from "cors";
import routerProduct from "./src/routes/product.routes.js";
import routerUsers from "./src/routes/users.routes.js";
import routerOrders from "./src/routes/order.routes.js";
import routerStoreConfig from "./src/routes/storeConfig.routes.js";
import { ensureInitialSeed } from "./src/seed/seedProducts.js";

dotenv.config();

const app = express();
connectDB().then(() => ensureInitialSeed());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cors());

// Rutas API REST
app.use("/api/products", routerProduct);
app.use("/api/users", routerUsers);
app.use("/api/orders", routerOrders);
app.use("/api/store-config", routerStoreConfig);

app.get("/", (req, res) => {
  res.json({ ok: true, msg: "API Vabel Moto Parts & Lubricantes funcionando" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Servidor corriendo en el puerto ${port}`);
});
