import type { TenantMeta } from "@/lib/tenant-helpers";
import type { ProductItem } from "@/components/client-interactions";

export interface ProductVariant {
  label: string;
  priceCents: number;
  note?: string;
}

export type ExtendedProductItem = ProductItem & {
  shortCategory: "Jabonería" | "Velas" | "Kits Ritual";
  weightLabel: string;
  aromaNotes: string;
  curingNote: string;
  skinType: string;
  variants: ProductVariant[];
  activeId: "maracuya" | "copoazu" | "sales";
};

export const BRAND_META: TenantMeta = {
  title: "Raíces Vivas by Kim",
  description:
    "Jabonería saponificada en frío con semillas de maracuyá y velas vegetales elaboradas a mano en pequeños lotes en San Fernando, Cali.",
  avatarUrl: "/media/vendors/raicesvivasbykim/avatar.webp",
  whatsappPhone: "+573183721156",
  email: "raicesvivasbykim@gatocolectivo.com",
  ciudad: "San Fernando, Cali",
  subdomain: "raicesvivasbykim",
  customDomain: "raicesvivasbykim.local",
  briefAnswers: {
    creador: "Kimberly",
    instagram: "@raicesvivasbykim",
    redes: {
      instagram: "@raicesvivasbykim",
    },
    metodosPago: ["Nequi", "Daviplata", "Bancolombia", "Efectivo en bazares"],
  },
};

export const BRAND_PRODUCTS: ExtendedProductItem[] = [
  {
    id: "raicesvivasbykim-1",
    title: "Jabón Botánico de Maracuyá Saponificado en Frío",
    priceCents: 2200000,
    slug: "jabon-botanico-de-maracuya-saponificado-en-frio-100g",
    description:
      "Barra curada durante cuatro semanas con aceite prensado en frío de semillas de maracuyá vallecaucano, manteca de copoazú y microexfoliación vegetal suave.",
    category: "Jabonería",
    shortCategory: "Jabonería",
    weightLabel: "100 g",
    aromaNotes: "Pulpa fresca de maracuyá · corteza cítrica · madera tibia",
    curingNote: "Curado lento en madera · 28 días",
    skinType: "Piel mixta, seca o sensible",
    activeId: "maracuya",
    variants: [
      {
        label: "Barra clásica Maracuyá (100 g)",
        priceCents: 2200000,
        note: "Fórmula base",
      },
      {
        label: "Maracuyá + Sales del Pacífico (100 g)",
        priceCents: 2400000,
        note: "Microexfoliación mineral",
      },
      {
        label: "Dúo ahorro x2 barras (200 g)",
        priceCents: 4000000,
        note: "Ahorras $ 4.000",
      },
    ],
    photos: [
      {
        url: "/media/vendors/raicesvivasbykim/jabon-maracuya.webp",
      },
    ],
  },
  {
    id: "raicesvivasbykim-2",
    title: "Vela Botánica en Cera de Soya Maracuyá Silvestre",
    priceCents: 3200000,
    slug: "vela-botanica-en-cera-de-soya-maracuya-silvestre-140g",
    description:
      "Vertida a mano en vaso de vidrio ámbar reutilizable con cera 100% de soya libre de parafina, mecha de algodón trenzado y notas tropicales suaves.",
    category: "Velas",
    shortCategory: "Velas",
    weightLabel: "140 g",
    aromaNotes: "Maracuyá silvestre · flor blanca · vainilla botánica",
    curingNote: "Combustión limpia · 32 horas aprox.",
    skinType: "Aromaterapia de hogar y baño",
    activeId: "copoazu",
    variants: [
      {
        label: "Vaso vidrio ámbar (140 g)",
        priceCents: 3200000,
        note: "Envase reutilizable",
      },
      {
        label: "Con empaque y tarjeta de regalo",
        priceCents: 3500000,
        note: "Caja kraft + dedicatoria",
      },
      {
        label: "Recarga en tu propio frasco (Cali)",
        priceCents: 2800000,
        note: "Abono circular -$ 4.000",
      },
    ],
    photos: [
      {
        url: "/media/vendors/raicesvivasbykim/vela-maracuya.webp",
      },
    ],
  },
  {
    id: "raicesvivasbykim-3",
    title: "Kit Ritual Maracuyá Botánico",
    priceCents: 8400000,
    slug: "kit-ritual-maracuya-botanico-vela-jabon-crema",
    description:
      "Ritual completo para ducha y descanso: incluye vela vegetal de 140 g, barra saponificada en frío de 100 g y crema corporal nutritiva de copoazú en empaque artesanal.",
    category: "Kits Ritual",
    shortCategory: "Kits Ritual",
    weightLabel: "Vela + Jabón + Crema",
    aromaNotes: "Maracuyá · manteca de copoazú · sales minerales",
    curingNote: "Empaque en papel kraft y yute natural",
    skinType: "Ritual completo o regalo botánico",
    activeId: "sales",
    variants: [
      {
        label: "Kit Ritual Estándar (3 piezas)",
        priceCents: 8400000,
        note: "Vela + Jabón + Crema",
      },
      {
        label: "Kit Regalo con dedicatoria caligrafiada",
        priceCents: 8800000,
        note: "Listo para regalar",
      },
      {
        label: "Kit Spa + Sales minerales de baño (150 g)",
        priceCents: 9400000,
        note: "Edición completa",
      },
    ],
    photos: [
      {
        url: "/media/vendors/raicesvivasbykim/kit-maracuya.webp",
      },
    ],
  },
];
