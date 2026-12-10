import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { connectDB } from "../config/db-config.js";
import { productModel } from "../models/products.models.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backupPath = path.join(__dirname, "backup-images.json");

function pickStudioImage(product) {
  const sku = (product.sku || "").toUpperCase();
  const cat = (product.category || "").toLowerCase();
  const name = (product.name || "").toLowerCase();
  const line = (product.businessLine || "").toLowerCase();

  // Mapeo directo por SKU conocido
  if (sku === "VB-VIS-ANTI") return "/products/studio/vision.jpg";
  if (sku === "VB-FRESH-5EN1") return "/products/studio/fresh.jpg";
  if (sku === "VB-LUB-100ML" || sku === "BAJ-KIT-NS200") return "/products/studio/lubri-bike.jpg";
  if (sku === "VB-SB4T-10W40") return "/products/studio/super-bike-10w40.jpg";
  if (sku === "VB-SB4T-20W50") return "/products/studio/super-bike-20w50.jpg";
  if (sku === "VB-SCAR-20W50" || sku === "VB-SC-20W50") return "/products/studio/super-car-20w50.jpg";
  if (sku === "IND-HID-AW68") return "/products/studio/hidraulico-iso68.jpg";
  if (sku === "VB-HID-68-ROJO" || sku === "VB-HID-ECO") return "/products/studio/hidraulico-rojo.jpg";
  if (sku === "VB-SB2T-JASOFB" || sku === "VB-VAL-SCT") return "/products/studio/moto-2t.jpg";
  if (sku === "VB-FRN-DOT34" || sku === "VB-ROCKET-EP") return "/products/studio/frenos-dot4.jpg";

  // Por categoría / nombre
  if (cat.includes("refrigerante") || name.includes("refrigerante") || name.includes("cool") || name.includes("bater")) {
    return "/products/studio/refrigerantes.jpg";
  }
  if (cat.includes("freno") || name.includes("freno") || name.includes("rocket") || name.includes("aditivo")) {
    return "/products/studio/frenos-dot4.jpg";
  }
  if (cat.includes("engranaje") || cat.includes("grasa") || cat.includes("turbina") || cat.includes("guía") || name.includes("engranaje") || name.includes("shc") || name.includes("valvulina")) {
    return "/products/studio/engranajes-industrial.jpg";
  }
  if (cat.includes("hidráulico") || cat.includes("hidraulico")) {
    return name.includes("rojo") ? "/products/studio/hidraulico-rojo.jpg" : "/products/studio/hidraulico-iso68.jpg";
  }
  if (line === "vehiculos") {
    if (cat.includes("diésel") || cat.includes("diesel") || name.includes("15w-40") || name.includes("diesel") || name.includes("diésel")) {
      return "/products/studio/hidraulico-rojo.jpg";
    }
    if (name.includes("5w-30") || name.includes("5w-40") || name.includes("sint") || name.includes("ultra") || name.includes("evolution") || name.includes("g1")) {
      return "/products/studio/gasolina-sintetico.jpg";
    }
    return "/products/studio/super-car-20w50.jpg";
  }
  if (line === "motos") {
    if (cat.includes("2t") || name.includes("2t")) {
      return "/products/studio/moto-2t.jpg";
    }
    if (name.includes("10w-40") || name.includes("10w40") || name.includes("sint")) {
      return "/products/studio/super-bike-10w40.jpg";
    }
    return "/products/studio/super-bike-20w50.jpg";
  }

  return "/products/studio/hidraulico-iso68.jpg";
}

async function run() {
  await connectDB();
  const products = await productModel.find();

  if (!fs.existsSync(backupPath)) {
    const backup = products.map((p) => ({
      _id: p._id,
      sku: p.sku,
      name: p.name,
      image: p.image,
      images: p.images,
    }));
    fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2), "utf8");
    console.log(`Respaldo guardado en ${backupPath} (${backup.length} productos)`);
  }

  let updated = 0;
  for (const product of products) {
    const studioImg = pickStudioImage(product);
    await productModel.updateOne(
      { _id: product._id },
      { $set: { image: studioImg, images: [studioImg] } }
    );
    updated++;
  }

  console.log(`Actualizados ${updated} productos en MongoDB con imágenes de estudio.`);
  process.exit(0);
}

run().catch((err) => {
  console.error("Error actualizando imágenes:", err);
  process.exit(1);
});
