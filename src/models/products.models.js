import mongoose, { Schema } from "mongoose";

export const BUSINESS_LINES = ["industrial", "vehiculos", "motos"];

export const PRODUCT_CATEGORIES = [
  "Aceites",
  "Hidráulicos",
  "Engranajes",
  "Grasas Industriales",
  "Diésel Pesado",
  "Gasolina Liviano",
  "Lubricantes y Cuidado",
  "Filtros",
  "Frenos",
  "Kit de arrastre",
  "Llantas",
  "Baterías",
  "Bujías",
];

const presentationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountLabel: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const technicalSpecSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    businessLine: {
      type: String,
      enum: BUSINESS_LINES,
      default: "motos",
      index: true,
    },
    name: {
      type: String,
      required: [true, "El nombre del producto es obligatorio"],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, "El SKU o código de referencia es obligatorio"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    brand: {
      type: String,
      required: [true, "La marca es obligatoria"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "La categoría es obligatoria"],
      enum: PRODUCT_CATEGORIES,
    },
    viscosityOrSpec: {
      type: String,
      default: "N/A",
      trim: true,
    },
    compatibility: {
      type: [String],
      default: ["Universal"],
    },
    compatibleCc: {
      type: String,
      default: "Universal",
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "El precio es obligatorio"],
      min: [0, "El precio no puede ser negativo"],
    },
    presentations: {
      type: [presentationSchema],
      default: [],
    },
    technicalSpecs: {
      type: [technicalSpecSchema],
      default: [],
    },
    tdsUrl: {
      type: String,
      default: "",
      trim: true,
    },
    msdsUrl: {
      type: String,
      default: "",
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, "El stock disponible es obligatorio"],
      min: [0, "El stock no puede ser negativo"],
      default: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 0,
    },
    images: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      required: [true, "La descripción técnica es obligatoria"],
      trim: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.pre("save", function (next) {
  if ((!this.images || this.images.length === 0) && this.image) {
    this.images = [this.image];
  } else if (this.images && this.images.length > 0 && !this.image) {
    this.image = this.images[0];
  }
  next();
});

export const productModel = mongoose.model("product", productSchema);
