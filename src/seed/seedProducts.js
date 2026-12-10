import bcrypt from "bcrypt";
import dotenv from "dotenv";
import { pathToFileURL } from "url";
import { connectDB } from "../config/db-config.js";
import { productModel } from "../models/products.models.js";
import { StoreConfigModel } from "../models/storeConfig.model.js";
import { UserModel } from "../models/users.models.js";

dotenv.config();

const sampleProducts = [
  // 1. LÍNEA INDUSTRIAL (Prioridad Principal)
  {
    businessLine: "industrial",
    name: "Aceite Hidráulico Antidesgaste ISO VG 68",
    sku: "IND-HID-AW68",
    brand: "Vabel Industrial",
    category: "Hidráulicos",
    viscosityOrSpec: "ISO VG 68 • DIN 51524-2 HLP",
    compatibility: ["Prensas Hidráulicas", "Inyectoras", "Maquinaria Amarilla"],
    compatibleCc: "Sistemas de Alta Presión",
    price: 345000,
    presentations: [
      { label: "Balde 5 Gal", price: 345000, discountLabel: "" },
      { label: "Tambor 55 Gal", price: 3420000, discountLabel: "Ahorras 10%" },
    ],
    technicalSpecs: [
      { label: "Viscosidad cinemática @ 40°C", value: "68.0 cSt" },
      { label: "Índice de viscosidad", value: "104" },
      { label: "Punto de inflamación (COC)", value: "232 °C" },
      { label: "Punto de fluidez", value: "-24 °C" },
    ],
    tdsUrl: "https://wa.me/573156999946?text=Solicito%20TDS%20IND-HID-AW68",
    msdsUrl: "https://wa.me/573156999946?text=Solicito%20MSDS%20IND-HID-AW68",
    stock: 18,
    lowStockThreshold: 4,
    images: ["/products/studio/hidraulico-iso68.jpg"],
    image: "/products/studio/hidraulico-iso68.jpg",
    description:
      "Fluido hidráulico antidesgaste de alta estabilidad térmica y oxidativa diseñado para bombas de paletas, pistones y engranajes en operación continua.",
  },
  {
    businessLine: "industrial",
    name: "Lubricante Engranajes Industriales EP 220",
    sku: "IND-ENG-220",
    brand: "Vabel Industrial",
    category: "Engranajes",
    viscosityOrSpec: "ISO VG 220 • AGMA 9005-F16 EP",
    compatibility: ["Reductores Industriales", "Cajas de Engranajes", "Molinos"],
    compatibleCc: "Servicio Severo EP",
    price: 389000,
    presentations: [
      { label: "Balde 5 Gal", price: 389000, discountLabel: "" },
      { label: "Tambor 55 Gal", price: 3850000, discountLabel: "Ahorras 10%" },
    ],
    technicalSpecs: [
      { label: "Viscosidad cinemática @ 40°C", value: "220 cSt" },
      { label: "Índice de viscosidad", value: "98" },
      { label: "Punto de inflamación (COC)", value: "248 °C" },
      { label: "Ensayo FZG (etapa falla)", value: "> 12" },
    ],
    tdsUrl: "https://wa.me/573156999946?text=Solicito%20TDS%20IND-ENG-220",
    msdsUrl: "https://wa.me/573156999946?text=Solicito%20MSDS%20IND-ENG-220",
    stock: 12,
    lowStockThreshold: 4,
    images: ["/products/studio/hidraulico-iso68.jpg"],
    image: "/products/studio/hidraulico-iso68.jpg",
    description:
      "Protección extrema presión (EP) contra micropitting, desgaste adhesivo y cargas de choque en reductores cerrados de alta carga.",
  },
  {
    businessLine: "industrial",
    name: "Grasa Complejo de Litio EP-2 Alta Temp",
    sku: "IND-GRS-EP2",
    brand: "Vabel Industrial",
    category: "Grasas Industriales",
    viscosityOrSpec: "NLGI 2 • Punto Goteo > 260°C",
    compatibility: ["Rodamientos", "Motores Eléctricos", "Bandas Transportadoras"],
    compatibleCc: "-20 °C a 160 °C",
    price: 295000,
    presentations: [
      { label: "Balde 16 Kg", price: 295000, discountLabel: "" },
      { label: "Caja x4 Baldes", price: 1090000, discountLabel: "Ahorras 8%" },
    ],
    technicalSpecs: [
      { label: "Consistencia NLGI", value: "Grado 2" },
      { label: "Espesante", value: "Complejo de Litio" },
      { label: "Punto de goteo", value: "265 °C" },
      { label: "Resistencia al agua", value: "Excelente" },
    ],
    tdsUrl: "https://wa.me/573156999946?text=Solicito%20TDS%20IND-GRS-EP2",
    msdsUrl: "https://wa.me/573156999946?text=Solicito%20MSDS%20IND-GRS-EP2",
    stock: 25,
    lowStockThreshold: 5,
    images: ["/products/studio/refrigerantes.jpg"],
    image: "/products/studio/refrigerantes.jpg",
    description:
      "Grasa multipropósito de extrema presión con alta estabilidad mecánica y resistencia al lavado por agua en rodamientos industriales.",
  },

  // 2. VEHÍCULOS LIVIANOS Y PESADOS
  {
    businessLine: "vehiculos",
    name: "Super Car SAE 20W-50 API SL",
    sku: "VB-SC-20W50",
    brand: "Vabel Auto",
    category: "Gasolina Liviano",
    viscosityOrSpec: "SAE 20W-50 • API SL Max Protección",
    compatibility: ["Automóviles Gasolina", "Vehículos a Gas", "Taxis y Utilitarios"],
    compatibleCc: "Climas Cálidos / Altas Temp.",
    price: 36000,
    presentations: [
      { label: "Cuarto (946 ml)", price: 36000, discountLabel: "" },
      { label: "Galón (3.78 L)", price: 132000, discountLabel: "Ahorras 8%" },
    ],
    technicalSpecs: [
      { label: "Viscosidad SAE", value: "20W-50" },
      { label: "Normativa", value: "API SL Max Protección" },
      { label: "Combustible", value: "Gasolina / Gas" },
      { label: "Aplicación", value: "Climas cálidos y motores de alto trabajo" },
    ],
    tdsUrl: "https://wa.me/573156999946?text=Solicito%20TDS%20VB-SC-20W50",
    msdsUrl: "https://wa.me/573156999946?text=Solicito%20MSDS%20VB-SC-20W50",
    stock: 28,
    lowStockThreshold: 5,
    images: ["/products/studio/super-car-20w50.jpg"],
    image: "/products/studio/super-car-20w50.jpg",
    description:
      "Lubricante multigrado 20W-50 ideal para climas cálidos y motores gasolina/gas que trabajan a altas temperaturas.",
  },
  {
    businessLine: "vehiculos",
    name: "Diésel Pesado 15W-40 API CK-4",
    sku: "FLT-DSL-15W40",
    brand: "Vabel Fleet",
    category: "Diésel Pesado",
    viscosityOrSpec: "15W-40 • API CK-4 / ACEA E9",
    compatibility: ["Tractocamiones", "Volquetas", "Buses Euro IV / V"],
    compatibleCc: "Flotas Diésel Pesado",
    price: 89000,
    presentations: [
      { label: "Galón (3.78 L)", price: 89000, discountLabel: "" },
      { label: "Balde 5 Gal", price: 415000, discountLabel: "Ahorras 7%" },
    ],
    technicalSpecs: [
      { label: "Viscosidad SAE", value: "15W-40" },
      { label: "TBN (Número Base Total)", value: "10.2 mg KOH/g" },
      { label: "Punto de inflamación", value: "228 °C" },
      { label: "Cenizas sulfatadas", value: "0.98 % peso" },
    ],
    tdsUrl: "https://wa.me/573156999946?text=Solicito%20TDS%20FLT-DSL-15W40",
    msdsUrl: "https://wa.me/573156999946?text=Solicito%20MSDS%20FLT-DSL-15W40",
    stock: 30,
    lowStockThreshold: 6,
    images: ["/products/studio/hidraulico-iso68.jpg"],
    image: "/products/studio/hidraulico-iso68.jpg",
    description:
      "Control superior de hollín, estabilidad al corte y protección extendida para motores diésel turboalimentados de flotas y transporte de carga.",
  },
  {
    businessLine: "vehiculos",
    name: "Full Sintético 5W-30 API SP / ILSAC GF-6A",
    sku: "AUT-SYN-5W30",
    brand: "Vabel Auto",
    category: "Gasolina Liviano",
    viscosityOrSpec: "5W-30 • 100% Sintético API SP",
    compatibility: ["Automóviles Gasolina", "SUVs", "Motores Turbo GDI"],
    compatibleCc: "Vehículos Livianos",
    price: 42000,
    presentations: [
      { label: "Cuarto (946 ml)", price: 42000, discountLabel: "" },
      { label: "Galón (3.78 L)", price: 154000, discountLabel: "Ahorras 8%" },
    ],
    technicalSpecs: [
      { label: "Viscosidad SAE", value: "5W-30" },
      { label: "Índice de viscosidad", value: "168" },
      { label: "Punto de fluidez", value: "-42 °C" },
      { label: "Certificación", value: "API SP / ILSAC GF-6A" },
    ],
    tdsUrl: "https://wa.me/573156999946?text=Solicito%20TDS%20AUT-SYN-5W30",
    msdsUrl: "https://wa.me/573156999946?text=Solicito%20MSDS%20AUT-SYN-5W30",
    stock: 22,
    lowStockThreshold: 5,
    images: ["/products/studio/super-car-20w50.jpg"],
    image: "/products/studio/super-car-20w50.jpg",
    description:
      "Máxima economía de combustible, protección contra pre-encendido a baja velocidad (LSPI) y limpieza de pistones para vehículos modernos.",
  },
  {
    businessLine: "vehiculos",
    name: "Refrigerantes VABEL IAT / OAT / HOAT",
    sku: "VB-REF-COLOR",
    brand: "Vabel",
    category: "Lubricantes y Cuidado",
    viscosityOrSpec: "IAT Verde • OAT Rojo • HOAT Azul & Naranja",
    compatibility: ["Vehículos Livianos", "Flotas Pesadas", "Maquinaria"],
    compatibleCc: "Protección Térmica Integral",
    price: 28000,
    presentations: [
      { label: "Galón (3.78 L)", price: 28000, discountLabel: "" },
      { label: "Caja x4 Galones", price: 102000, discountLabel: "Ahorras 9%" },
    ],
    technicalSpecs: [
      { label: "Verde — IAT", value: "Inorgánico (motores antiguos)" },
      { label: "Rojo — OAT", value: "Orgánico (larga duración)" },
      { label: "Azul / Naranja — HOAT", value: "Híbrido (antiguos y nuevos)" },
    ],
    stock: 32,
    lowStockThreshold: 6,
    images: ["/products/studio/refrigerantes.jpg"],
    image: "/products/studio/refrigerantes.jpg",
    description:
      "Línea completa de refrigerantes VABEL. Verifica siempre la especificación del fabricante antes de elegir o mezclar.",
  },

  // 3. LÍNEA DE MOTOS (Marca Propia Vabel)
  {
    businessLine: "motos",
    name: "Súper Bike 4T SAE 20W-50",
    sku: "VB-SB4T-20W50",
    brand: "Vabel",
    category: "Aceites",
    viscosityOrSpec: "20W-50 API-SN JASO-MA",
    compatibility: ["Boxer CT100", "Pulsar NS200", "Apache RTR 160", "AKT NKD 125", "Suzuki GN 125"],
    compatibleCc: "100cc - 250cc",
    price: 32000,
    presentations: [
      { label: "Unidad 1 L", price: 32000, discountLabel: "" },
      { label: "Caja x12", price: 345000, discountLabel: "Ahorras 10%" },
    ],
    technicalSpecs: [
      { label: "Viscosidad SAE", value: "20W-50" },
      { label: "Normativa", value: "API-SN / JASO-MA" },
      { label: "Protección embrague", value: "Embrague húmedo antideslizante" },
      { label: "Estabilidad térmica", value: "No se encapsula ni se evapora" },
    ],
    stock: 24,
    lowStockThreshold: 5,
    images: ["/products/studio/super-bike-20w50.jpg"],
    image: "/products/studio/super-bike-20w50.jpg",
    description:
      "Aceite lubricante 4T de alto desempeño formulado para brindar máxima protección al motor y embrague húmedo. No se encapsula ni se evapora bajo altas temperaturas.",
  },
  {
    businessLine: "motos",
    name: "Súper Bike 4T Semi SAE 10W-40",
    sku: "VB-SB4T-10W40",
    brand: "Vabel",
    category: "Aceites",
    viscosityOrSpec: "Semi 10W-40 • API-SL JASO-MA2",
    compatibility: ["Pulsar NS200", "Yamaha NMAX", "Yamaha FZ 2.0", "Suzuki Gixxer 150", "Honda CB190R"],
    compatibleCc: "125cc - 400cc",
    price: 38000,
    presentations: [
      { label: "Unidad 1 L", price: 38000, discountLabel: "" },
      { label: "Caja x12", price: 410000, discountLabel: "Ahorras 10%" },
    ],
    technicalSpecs: [
      { label: "Viscosidad SAE", value: "Semi 10W-40" },
      { label: "Normativa", value: "API-SL / JASO-MA2" },
      { label: "Arranque", value: "Rápido en frío" },
      { label: "Protección", value: "Limpieza interna y antidesgaste" },
    ],
    stock: 20,
    lowStockThreshold: 5,
    images: ["/products/studio/super-bike-10w40.jpg"],
    image: "/products/studio/super-bike-10w40.jpg",
    description:
      "Aceite semisintético de alto desempeño para motos 4T. Facilita el arranque en frío, mantiene la limpieza del motor y prolonga su vida útil.",
  },
  {
    businessLine: "motos",
    name: "Vabel Lub - Lubri Bike Cadena (100 ml)",
    sku: "VB-LUB-100ML",
    brand: "Vabel",
    category: "Lubricantes y Cuidado",
    viscosityOrSpec: "Alto Rendimiento 100 ml",
    compatibility: ["Pulsar NS200", "Yamaha NMAX", "Yamaha FZ 2.0", "Suzuki Gixxer 150", "AKT NKD 125"],
    compatibleCc: "Universal (100cc - 1000cc)",
    price: 18500,
    presentations: [
      { label: "Unidad 100 ml", price: 18500, discountLabel: "" },
      { label: "Pack x3", price: 49900, discountLabel: "Ahorras 10%" },
    ],
    technicalSpecs: [
      { label: "Contenido neto", value: "100 ml con aplicador de precisión" },
      { label: "Compatibilidad", value: "Cadenas estándar y O-Ring" },
      { label: "Protección", value: "Anticorrosivo y antidesgaste" },
    ],
    stock: 30,
    lowStockThreshold: 6,
    images: ["/products/studio/lubri-bike.jpg"],
    image: "/products/studio/lubri-bike.jpg",
    description:
      "Lubricante especializado para cadenas de motocicleta. Reduce la fricción, protege contra la corrosión y prolonga la vida útil del kit de arrastre.",
  },
  {
    businessLine: "motos",
    name: "Vabel Bike Visión Antiempañante",
    sku: "VB-VIS-ANTI",
    brand: "Vabel",
    category: "Lubricantes y Cuidado",
    viscosityOrSpec: "Fórmula Antiempañante Visera",
    compatibility: ["Universal", "Yamaha NMAX", "Pulsar NS200", "Honda CB190R"],
    compatibleCc: "Universal (Cascos y Viseras)",
    price: 16000,
    presentations: [
      { label: "Unidad Spray", price: 16000, discountLabel: "" },
      { label: "Pack x3", price: 43000, discountLabel: "Ahorras 10%" },
    ],
    technicalSpecs: [
      { label: "Aplicación", value: "Viseras de cascos y gafas" },
      { label: "Secado", value: "Rápido sin residuos" },
    ],
    stock: 18,
    lowStockThreshold: 5,
    images: ["/products/studio/vision.jpg"],
    image: "/products/studio/vision.jpg",
    description:
      "Spray antiempañante para cascos y viseras. Garantiza visión clara en todo momento, lluvia o neblina para mayor seguridad en cada ruta.",
  },
  {
    businessLine: "motos",
    name: "Vabel Fresh Desinfectante para Cascos",
    sku: "VB-FRESH-5EN1",
    brand: "Vabel",
    category: "Lubricantes y Cuidado",
    viscosityOrSpec: "Desinfectante 5 Beneficios",
    compatibility: ["Universal", "Cascos Integrales", "Cascos Abatibles"],
    compatibleCc: "Universal (Cascos y Guantes)",
    price: 17000,
    presentations: [
      { label: "Unidad Spray", price: 17000, discountLabel: "" },
      { label: "Pack x3", price: 45900, discountLabel: "Ahorras 10%" },
    ],
    technicalSpecs: [
      { label: "Acción", value: "Desinfecta y neutraliza olores al instante" },
      { label: "Uso", value: "Diario en interiores de cascos y guantes" },
    ],
    stock: 4,
    lowStockThreshold: 5,
    images: ["/products/studio/fresh.jpg"],
    image: "/products/studio/fresh.jpg",
    description:
      "Fórmula avanzada que neutraliza malos olores al instante y desinfecta el interior del casco, ideal para uso diario en ciudad o carretera.",
  },
];

export async function ensureInitialSeed() {
  try {
    await StoreConfigModel.findOneAndUpdate(
      { singletonKey: "default" },
      {
        $setOnInsert: {
          singletonKey: "default",
          storeName: "Vabel Lubricantes — Industria, Flotas y Motos",
          whatsappNumber: "573156999946",
          nequiNumber: "3156999946",
          daviplataNumber: "3156999946",
          accountHolderName: "Vabel Lubricantes",
        },
      },
      { upsert: true, new: true }
    );

    const existingAdmin = await UserModel.findOne({ role: "admin" });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash("Admin1234!", 10);
      await UserModel.create({
        name: "Administrador Vabel",
        email: "admin@vabelmotos.com",
        password: passwordHash,
        role: "admin",
        verified: true,
      });
    }

    for (const item of sampleProducts) {
      await productModel.findOneAndUpdate(
        { sku: item.sku },
        { $setOnInsert: item },
        { upsert: true, new: true }
      );
    }
  } catch (error) {
    console.error("Error en precarga inicial:", error);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  connectDB()
    .then(() => ensureInitialSeed())
    .then(() => {
      console.log("Seed completado con éxito.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Error ejecutando seed:", err);
      process.exit(1);
    });
}
