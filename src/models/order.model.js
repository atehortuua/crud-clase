import mongoose, { Schema } from "mongoose";

export const ORDER_STATUSES = [
  "Pendiente de confirmación",
  "Confirmado",
  "Enviado",
  "Entregado",
  "Cancelado",
];

export const PAYMENT_METHODS = ["Contraentrega", "Nequi", "Daviplata"];

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "product",
      required: true,
    },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    brand: { type: String, default: "" },
    presentationLabel: { type: String, default: "" },
    image: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    customer: {
      name: { type: String, required: [true, "El nombre es obligatorio"], trim: true },
      phone: { type: String, required: [true, "El teléfono es obligatorio"], trim: true },
      cityNeighborhood: {
        type: String,
        required: [true, "La ciudad/barrio es obligatoria"],
        trim: true,
      },
      address: {
        type: String,
        required: [true, "La dirección exacta es obligatoria"],
        trim: true,
      },
      notes: { type: String, default: "", trim: true },
    },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      required: [true, "El método de pago es obligatorio"],
    },
    paymentProofUrl: {
      type: String,
      default: "",
    },
    paymentReference: {
      type: String,
      default: "",
      trim: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "La orden debe incluir al menos un producto",
      },
    },
    subtotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    shippingOption: {
      type: String,
      enum: ["bogota_local", "bogota_pickup", "nacional"],
      default: "bogota_local",
    },
    shippingCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    requiresInvoice: {
      type: Boolean,
      default: false,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "Pendiente de confirmación",
    },
    stockDeducted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const OrderModel = mongoose.model("Order", orderSchema);
