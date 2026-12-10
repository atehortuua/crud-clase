import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { connectDB } from "../config/db-config.js";
import { productModel } from "../models/products.models.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backupPath = path.join(__dirname, "backup-images.json");

async function run() {
  await connectDB();
  const backup = JSON.parse(fs.readFileSync(backupPath, "utf8"));
  for (const item of backup) {
    await productModel.updateOne(
      { _id: item._id },
      { $set: { image: item.image || "", images: item.images || [] } }
    );
  }
  console.log(`Restaurados ${backup.length} productos exactamente como estaban.`);
  process.exit(0);
}

run().catch((err) => {
  console.error("Error restaurando imágenes:", err);
  process.exit(1);
});
