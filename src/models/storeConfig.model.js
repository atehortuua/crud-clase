import mongoose from "mongoose";

const storeConfigSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "default",
      unique: true,
    },
    storeName: {
      type: String,
      default: "Vabel Moto Parts & Lubricantes",
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: "573156999946",
      trim: true,
    },
    nequiNumber: {
      type: String,
      default: "3156999946",
      trim: true,
    },
    nequiQrUrl: {
      type: String,
      default: "",
      trim: true,
    },
    daviplataNumber: {
      type: String,
      default: "3156999946",
      trim: true,
    },
    daviplataQrUrl: {
      type: String,
      default: "",
      trim: true,
    },
    accountHolderName: {
      type: String,
      default: "Vabel Moto Repuestos",
      trim: true,
    },
  },
  { timestamps: true }
);

export const StoreConfigModel = mongoose.model("StoreConfig", storeConfigSchema);
