import { StoreConfigModel } from "../models/storeConfig.model.js";

export async function getStoreConfig(req, res) {
  try {
    let config = await StoreConfigModel.findOne({ singletonKey: "default" });
    if (!config) {
      config = await StoreConfigModel.create({
        singletonKey: "default",
        whatsappNumber: "573156999946",
        nequiNumber: "3156999946",
        daviplataNumber: "3156999946",
      });
    }
    return res.status(200).json({ ok: true, config });
  } catch (error) {
    console.error("Error al obtener configuración de tienda:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}

export async function updateStoreConfig(req, res) {
  try {
    const allowedFields = [
      "storeName",
      "whatsappNumber",
      "nequiNumber",
      "nequiQrUrl",
      "daviplataNumber",
      "daviplataQrUrl",
      "accountHolderName",
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = String(req.body[field]).trim();
      }
    }

    const config = await StoreConfigModel.findOneAndUpdate(
      { singletonKey: "default" },
      { $set: updates },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({ ok: true, config });
  } catch (error) {
    console.error("Error al actualizar configuración de tienda:", error);
    return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
  }
}
