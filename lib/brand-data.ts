import type { TenantMeta } from "@/components/tenant-layout";
import type { ProductItem } from "@/components/client-interactions";

export const BRAND_META: TenantMeta = {
  "title": "Raíces Vivas by Kim",
  "description": "Jabonería saponificada en frío con semillas de maracuyá y velas vegetales",
  "avatarUrl": "/media/vendors/raicesvivasbykim/avatar.webp",
  "whatsappPhone": "+573183721156",
  "email": "raicesvivasbykim@gatocolectivo.com",
  "ciudad": "San Fernando, Cali",
  "subdomain": "raicesvivasbykim",
  "customDomain": "raicesvivasbykim.local",
  "briefAnswers": {
    "instagram": "@raicesvivasbykim"
  }
};

export const BRAND_PRODUCTS: ProductItem[] = [
  {
    "id": "raicesvivasbykim-1",
    "title": "Jabón Botánico de Maracuyá Saponificado en Frío (100g)",
    "priceCents": 2200000,
    "slug": "jabon-botanico-de-maracuya-saponificado-en-frio-100g",
    "description": "Jabón Botánico de Maracuyá Saponificado en Frío (100g) — $22.000 COP",
    "category": "Botánica de Maracuyá & Cuidado Corporal",
    "photos": [
      {
        "url": "/media/vendors/raicesvivasbykim/jabon-maracuya.webp"
      }
    ]
  },
  {
    "id": "raicesvivasbykim-2",
    "title": "Vela Botánica en Cera de Soya Maracuyá Silvestre (140g)",
    "priceCents": 3200000,
    "slug": "vela-botanica-en-cera-de-soya-maracuya-silvestre-140g",
    "description": "Vela Botánica en Cera de Soya Maracuyá Silvestre (140g) — $32.000 COP",
    "category": "Botánica de Maracuyá & Cuidado Corporal",
    "photos": [
      {
        "url": "/media/vendors/raicesvivasbykim/kit-maracuya.webp"
      }
    ]
  },
  {
    "id": "raicesvivasbykim-3",
    "title": "Kit Ritual Maracuyá Botánico (Vela + Jabón + Crema)",
    "priceCents": 8400000,
    "slug": "kit-ritual-maracuya-botanico-vela-jabon-crema",
    "description": "Kit Ritual Maracuyá Botánico (Vela + Jabón + Crema) — $84.000 COP",
    "category": "Botánica de Maracuyá & Cuidado Corporal",
    "photos": [
      {
        "url": "/media/vendors/raicesvivasbykim/vela-maracuya.webp"
      }
    ]
  }
];
