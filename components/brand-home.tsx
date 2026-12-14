"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  Package,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SpotlightRevealHero } from "@/components/ui/spotlight-reveal-hero";
import type { BagLineItem } from "@/components/bag-drawer";
import {
  BRAND_PRODUCTS,
  type ExtendedProductItem,
  type ProductVariant,
} from "@/lib/brand-data";
import { cn, formatCOP } from "@/lib/utils";
import { whatsappLinkFor, type TenantMeta } from "@/lib/tenant-helpers";

const ProductDetailModal = dynamic(
  () =>
    import("@/components/product-modal").then((mod) => mod.ProductDetailModal),
  { ssr: false }
);

const BagDrawer = dynamic(
  () => import("@/components/bag-drawer").then((mod) => mod.BagDrawer),
  { ssr: false }
);

interface RaicesVivasBespokeHomeProps {
  meta: TenantMeta;
  products?: ExtendedProductItem[];
  footer?: React.ReactNode;
}

type CategoryFilter = "Todos" | "Jabonería" | "Velas" | "Kits Ritual";

interface BotanicalActive {
  id: "maracuya" | "copoazu" | "sales";
  index: string;
  name: string;
  origin: string;
  extraction: string;
  benefit: string;
  detail: string;
  ritualNote: string;
  featuredProductId: string;
}

const TRUST_PILLARS = [
  {
    value: "28 días de curado",
    caption: "Saponificación en frío sobre madera",
  },
  {
    value: "100% cera de soya",
    caption: "Vertida en vidrio ámbar reutilizable",
  },
  {
    value: "Envío el mismo día",
    caption: "Gratis en Cali desde $70.000 COP",
  },
  {
    value: "San Fernando, Cali",
    caption: "Lotes pequeños hechos por Kimberly",
  },
] as const;

const PACIFIC_ACTIVES: BotanicalActive[] = [
  {
    id: "maracuya",
    index: "01",
    name: "Aceite de Semillas de Maracuyá",
    origin: "Cultivos familiares · Valle del Cauca",
    extraction: "Prensado mecánico en frío",
    benefit: "Antioxidante botánico y luminosidad",
    detail:
      "Concentrado natural de pasiflorina, vitamina C y carotenoides extraídos en frío para calmar la piel reactiva y devolver elasticidad sin saturar los poros.",
    ritualNote: "Presente en toda la línea de jabonería y el kit ritual.",
    featuredProductId: "raicesvivasbykim-1",
  },
  {
    id: "copoazu",
    index: "02",
    name: "Manteca Pura de Copoazú",
    origin: "Bosque húmedo · Litoral y Amazonía",
    extraction: "Refinamiento físico sin solventes",
    benefit: "Retención hídrica prolongada",
    detail:
      "Capacidad de retención de agua superior al karité tradicional. Protege la barrera cutánea frente al sol y la brisa caleña con un acabado seco y aterciopelado.",
    ritualNote: "Base nutritiva de nuestras cremas y barras de curado lento.",
    featuredProductId: "raicesvivasbykim-2",
  },
  {
    id: "sales",
    index: "03",
    name: "Sales Minerales del Pacífico",
    origin: "Cosecha artesanal · Costa Pacífica",
    extraction: "Secado solar y tamizado fino",
    benefit: "Microexfoliación y descanso mineral",
    detail:
      "Ricas en magnesio y oligoelementos marinos que afinan la textura de la piel y acompañan el ritual nocturno de baño caliente y vela vegetal.",
    ritualNote: "Disponible como acabado en barra exfoliante y kit spa.",
    featuredProductId: "raicesvivasbykim-3",
  },
];

const CUSTOMER_VOICES = [
  {
    quote:
      "Tenía la piel tirante después de la ducha por jabones comerciales; con la barra de maracuyá curada en frío noté alivio desde la primera semana y me dura más de un mes.",
    author: "Daniela Mosquera",
    context: "Arquitecta · San Antonio, Cali",
  },
  {
    quote:
      "Encargué dos kits ritual para aniversario y llegaron el mismo día en papel kraft impecable. Ya devolví mi primer vaso ámbar en bazar para recargar la vela de soya.",
    author: "Andrés Felipe Giraldo",
    context: "Diseñador industrial · Granada, Cali",
  },
  {
    quote:
      "La vela de maracuyá silvestre perfuma la sala sin marear ni dejar hollín negro en el vidrio. Se siente el cuidado artesanal en cada detalle.",
    author: "Valentina Caicedo",
    context: "Fisioterapeuta · Ciudad Jardín, Cali",
  },
] as const;

const CUSTOM_OCCASIONS = [
  {
    id: "personal",
    label: "Uso personal",
    defaultText:
      "Quisiera recomendación según mi tipo de piel para armar mi rutina con jabón y vela.",
  },
  {
    id: "regalo",
    label: "Regalo con dedicatoria",
    defaultText:
      "Busco un kit botánico empacado para regalo con tarjeta personalizada para entregar en Cali.",
  },
  {
    id: "evento",
    label: "Recordatorios o evento",
    defaultText:
      "Quisiera cotizar mini jabones o velas de soya personalizadas para una celebración especial.",
  },
] as const;

const BAG_STORAGE_KEY = "raicesvivas_bag_v2";

const ProductCard = React.memo(function ProductCard({
  product,
  justAdded,
  onQuickAdd,
  onOpenDetail,
}: {
  product: ExtendedProductItem;
  justAdded: boolean;
  onQuickAdd: (product: ExtendedProductItem) => void;
  onOpenDetail: (product: ExtendedProductItem) => void;
}) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const photoUrl = product.photos[0]?.url;
  const basePrice = product.variants[0]?.priceCents ?? product.priceCents;

  const handleLampMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <article
      onPointerMove={handleLampMove}
      className="lamp-card group flex flex-col justify-between rounded-2xl border border-[#EAEDDD]/[0.09] bg-[#0D0F0D] overflow-hidden transition-all duration-300 sm:hover:-translate-y-0.5 hover:border-[#EAEDDD]/[0.18]"
    >
      <div>
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          aria-label={`Ver detalles de ${product.title}`}
          className="relative block w-full aspect-[4/3] sm:aspect-[4/4] overflow-hidden bg-[#131613] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EAEDDD]/80"
        >
          {photoUrl && !imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt={product.title}
              width={640}
              height={640}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out sm:group-hover:scale-[1.04]"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#171B16] to-[#0B0D0B] text-[#9AA092] p-6">
              <Package className="h-7 w-7 text-[#9AB07B]" />
              <span className="text-xs font-medium text-center">
                {product.title}
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D0F0D]/90 via-[#0D0F0D]/30 to-transparent" />
        </button>

        <div className="p-5 sm:p-6 pb-4 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#989F90]">
            <span>{product.shortCategory}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{product.weightLabel}</span>
            {product.variants.length > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#9AB07B]">
                  {product.variants.length} presentaciones
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="text-left block w-full cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-sans text-[18px] font-medium tracking-[-0.015em] text-[#F4F3EA] group-hover:text-white transition-colors leading-snug">
              {product.title}
            </h3>
          </button>

          <p className="text-sm text-[#B3B8AC] leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 mt-2 border-t border-[#EAEDDD]/[0.07] space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            {product.variants.length > 1 && (
              <span className="text-[11px] text-[#93998B] leading-none mb-1">
                Desde
              </span>
            )}
            <span className="font-mono tabular-nums text-lg font-medium text-[#F4F3EA] leading-none">
              {formatCOP(basePrice)}{" "}
              <span className="text-[11px] font-sans font-normal text-[#93998B]">
                COP
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="link-underline text-xs font-medium text-[#C8CCB8] hover:text-[#F6F6EE] min-h-[44px] px-1 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Ver opciones</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onQuickAdd(product)}
          className={cn(
            "w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-xs font-semibold active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAEDDD]",
            justAdded
              ? "bg-[#192317] text-[#BBD2A2] border border-[#5D7449]/60"
              : "bg-[#151814] hover:bg-[#EAEDDD] text-[#EAEDDD] hover:text-[#15160F] border border-[#EAEDDD]/[0.14] hover:border-[#EAEDDD]"
          )}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Agregado a la bolsa</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              <span>Agregar a la bolsa</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
});

const FilteredSpotlightCard = React.memo(function FilteredSpotlightCard({
  product,
  onAddVariant,
  onOpenDetail,
}: {
  product: ExtendedProductItem;
  onAddVariant: (product: ExtendedProductItem, variant: ProductVariant) => void;
  onOpenDetail: (product: ExtendedProductItem) => void;
}) {
  const [selectedVariant, setSelectedVariant] = React.useState<ProductVariant>(
    product.variants[0] || {
      label: product.weightLabel,
      priceCents: product.priceCents,
    }
  );
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setSelectedVariant(
      product.variants[0] || {
        label: product.weightLabel,
        priceCents: product.priceCents,
      }
    );
  }, [product]);

  const photoUrl = product.photos[0]?.url;

  return (
    <article className="grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-2xl border border-[#EAEDDD]/[0.1] bg-[#0D0F0D] overflow-hidden">
      <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[440px] bg-[#131613]">
        {photoUrl && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt={product.title}
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#171B16] to-[#0B0D0B] text-[#989F90] p-8">
            <Package className="h-8 w-8 text-[#9AB07B]" />
            <span className="text-sm font-medium">{product.title}</span>
          </div>
        )}
      </div>

      <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs text-[#989F90]">
              {product.shortCategory} · {product.weightLabel} ·{" "}
              {product.curingNote}
            </p>
            <h3 className="font-sans text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#F4F3EA] leading-snug">
              {product.title}
            </h3>
            <p className="font-mono tabular-nums text-xl font-medium text-[#F4F3EA] pt-1">
              {formatCOP(selectedVariant.priceCents)}{" "}
              <span className="text-xs font-sans font-normal text-[#989F90]">
                COP
              </span>
            </p>
          </div>

          <p className="text-sm text-[#B8BEB2] leading-relaxed">
            {product.description}
          </p>

          <p className="text-xs text-[#989F90]">
            <span className="text-[#E2E5D7] font-medium">Notas:</span>{" "}
            {product.aromaNotes}
          </p>

          <div className="space-y-2 pt-2 border-t border-[#EAEDDD]/[0.08]">
            <span className="block text-xs font-medium text-[#E2E5D7]">
              Elige presentación
            </span>
            <div className="grid grid-cols-1 gap-2">
              {product.variants.map((variant) => {
                const active = selectedVariant.label === variant.label;
                return (
                  <button
                    key={variant.label}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={cn(
                      "w-full text-left px-3.5 py-2.5 min-h-[46px] rounded-xl border text-xs active:scale-[0.99] transition-all cursor-pointer flex items-center justify-between gap-3",
                      active
                        ? "border-[#9AB07B]/70 bg-[#171F15] text-[#F4F3EA]"
                        : "border-[#EAEDDD]/[0.1] bg-[#121512] text-[#C2C6BA] hover:border-[#EAEDDD]/[0.24]"
                    )}
                  >
                    <span className="font-medium truncate">{variant.label}</span>
                    <span className="font-mono tabular-nums font-medium shrink-0">
                      {formatCOP(variant.priceCents)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => onAddVariant(product, selectedVariant)}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#EAEDDD] hover:bg-[#FBFBF2] active:scale-[0.98] text-[#15160F] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Agregar a la bolsa</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl border border-[#EAEDDD]/[0.16] hover:bg-[#EAEDDD]/[0.06] active:scale-[0.98] text-[#EAEDDD] text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Agregar nota o ver ficha</span>
          </button>
        </div>
      </div>
    </article>
  );
});

const BotanicalActivesSection = React.memo(function BotanicalActivesSection({
  catalog,
  onSelectProduct,
}: {
  catalog: ExtendedProductItem[];
  onSelectProduct: (product: ExtendedProductItem) => void;
}) {
  const [selectedActiveId, setSelectedActiveId] = React.useState<
    "maracuya" | "copoazu" | "sales"
  >("maracuya");
  const [apothecaryImgFailed, setApothecaryImgFailed] = React.useState(false);

  const selectedActive =
    PACIFIC_ACTIVES.find((a) => a.id === selectedActiveId) ||
    PACIFIC_ACTIVES[0];

  return (
    <section
      id="botanica"
      className="cv-auto botanical-surface py-16 sm:py-28 border-b border-[#EAEDDD]/[0.08] bg-[#0B0D0B]"
    >
      <div className="relative z-10 container max-w-7xl space-y-10 sm:space-y-12">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-mono tabular-nums tracking-wide text-[#9AB07B]">
            02 · Boticaria natural
          </p>
          <h2 className="font-sans text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F4F3EA] text-balance">
            Ingredientes nativos del{" "}
            <span className="font-display italic font-normal text-[#EAEDDD]">
              litoral y el Valle
            </span>
          </h2>
          <p className="text-sm sm:text-[15px] text-[#B3B8AC] leading-relaxed">
            Trabajamos con aceites prensados en frío y mantecas vegetales de
            productores locales, sin sulfatos ni fragancias sintéticas pesadas.
          </p>
        </div>

        {/* Mobile editorial apothecary visual banner */}
        <div className="lg:hidden relative h-44 w-full rounded-2xl overflow-hidden border border-[#EAEDDD]/[0.1] bg-[#131613]">
          {!apothecaryImgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/media/editorial/botanical-apothecary.webp"
              alt="Frasco ámbar botánico con extractos vegetales prensados en frío"
              width={640}
              height={420}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              referrerPolicy="no-referrer"
              onError={() => setApothecaryImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#181D16] to-[#0B0D0B]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0B]/92 via-[#0B0D0B]/35 to-transparent" />
          <div className="absolute bottom-3.5 left-4 right-4">
            <p className="text-xs text-[#DCE0D2]">
              Toca cada activo para ver origen, extracción y fórmula
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between divide-y divide-[#EAEDDD]/[0.08] border-y border-[#EAEDDD]/[0.08]">
            {PACIFIC_ACTIVES.map((active) => {
              const isSelected = selectedActive.id === active.id;
              return (
                <div
                  key={active.id}
                  className={cn(
                    "transition-colors duration-200",
                    isSelected
                      ? "bg-[#121611]"
                      : "bg-transparent hover:bg-[#EAEDDD]/[0.025]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedActiveId(active.id)}
                    aria-expanded={isSelected}
                    aria-controls={`activo-panel-${active.id}`}
                    className="w-full text-left py-5 sm:py-7 px-4 sm:px-5 cursor-pointer flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9AB07B]"
                  >
                    <div className="flex items-start sm:items-baseline justify-between gap-3">
                      <div className="flex items-baseline gap-2.5 sm:gap-3 min-w-0">
                        <span
                          className={cn(
                            "font-mono tabular-nums text-xs shrink-0",
                            isSelected ? "text-[#9AB07B]" : "text-[#8A9183]"
                          )}
                        >
                          {active.index}.
                        </span>
                        <div className="min-w-0">
                          <h3
                            className={cn(
                              "font-sans text-lg sm:text-xl font-medium tracking-[-0.015em] transition-colors leading-snug",
                              isSelected ? "text-[#F6F6EE]" : "text-[#CFD3C7]"
                            )}
                          >
                            {active.name}
                          </h3>
                          <span className="sm:hidden block text-xs text-[#989F90] mt-0.5">
                            {active.benefit}
                          </span>
                        </div>
                      </div>
                      <span className="hidden sm:inline text-xs text-[#989F90] shrink-0">
                        {active.benefit}
                      </span>
                      <ChevronDown
                        className={cn(
                          "lg:hidden h-4 w-4 text-[#989F90] shrink-0 mt-1 transition-transform duration-200",
                          isSelected && "rotate-180 text-[#9AB07B]"
                        )}
                        aria-hidden="true"
                      />
                    </div>

                    <p className="text-sm text-[#B3B8AC] leading-relaxed sm:pl-7 max-w-xl">
                      {active.detail}
                    </p>
                  </button>

                  {/* Mobile inline ficha */}
                  {isSelected && (
                    <div
                      id={`activo-panel-${active.id}`}
                      className="lg:hidden px-4 pb-5 pt-1 space-y-4"
                    >
                      <dl className="rounded-xl border border-[#EAEDDD]/[0.08] bg-[#090B09] p-4 space-y-3 text-xs">
                        <div className="flex items-start justify-between gap-4 pb-2.5 border-b border-[#EAEDDD]/[0.07]">
                          <dt className="text-[#93998B] shrink-0">Origen</dt>
                          <dd className="text-[#ECEEE4] text-right font-medium">
                            {active.origin}
                          </dd>
                        </div>
                        <div className="flex items-start justify-between gap-4 pb-2.5 border-b border-[#EAEDDD]/[0.07]">
                          <dt className="text-[#93998B] shrink-0">Extracción</dt>
                          <dd className="text-[#ECEEE4] text-right font-medium">
                            {active.extraction}
                          </dd>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                          <dt className="text-[#93998B] shrink-0">
                            Uso en taller
                          </dt>
                          <dd className="text-[#C5C8BC] text-right leading-relaxed">
                            {active.ritualNote}
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={() => {
                          const matched = catalog.find(
                            (p) => p.id === active.featuredProductId
                          );
                          if (matched) onSelectProduct(matched);
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#EAEDDD] hover:bg-[#FBFBF2] active:scale-[0.98] text-[#15160F] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
                      >
                        <span>Ver fórmula con este activo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop persistent apothecary card */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between rounded-2xl border border-[#EAEDDD]/[0.1] bg-[#0D0F0D] overflow-hidden">
            <div className="relative h-64 w-full overflow-hidden bg-[#131613]">
              {!apothecaryImgFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/media/editorial/botanical-apothecary.webp"
                  alt="Frasco ámbar botánico con extractos vegetales prensados en frío"
                  width={640}
                  height={420}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  referrerPolicy="no-referrer"
                  onError={() => setApothecaryImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#181D16] to-[#0B0D0B]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F0D] via-[#0D0F0D]/45 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <p className="text-xs font-mono text-[#9AB07B]">
                  Ficha del ingrediente · {selectedActive.index}
                </p>
                <p className="font-sans text-xl font-medium tracking-[-0.015em] text-[#F6F6EE] mt-0.5">
                  {selectedActive.name}
                </p>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-6">
              <dl className="space-y-3.5 text-sm">
                <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#EAEDDD]/[0.08]">
                  <dt className="text-[#93998B] text-xs shrink-0">Origen</dt>
                  <dd className="text-[#ECEEE4] text-right text-xs font-medium">
                    {selectedActive.origin}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#EAEDDD]/[0.08]">
                  <dt className="text-[#93998B] text-xs shrink-0">
                    Extracción
                  </dt>
                  <dd className="text-[#ECEEE4] text-right text-xs font-medium">
                    {selectedActive.extraction}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-[#93998B] text-xs shrink-0">
                    Uso en taller
                  </dt>
                  <dd className="text-[#C5C8BC] text-right text-xs leading-relaxed">
                    {selectedActive.ritualNote}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => {
                  const matched = catalog.find(
                    (p) => p.id === selectedActive.featuredProductId
                  );
                  if (matched) onSelectProduct(matched);
                }}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#EAEDDD] hover:bg-[#FBFBF2] active:scale-[0.98] text-[#15160F] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Ver fórmula con este activo</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

const CustomOrderSection = React.memo(function CustomOrderSection({
  meta,
}: {
  meta: TenantMeta;
}) {
  const [customOccasion, setCustomOccasion] = React.useState<
    "personal" | "regalo" | "evento"
  >("regalo");
  const [customMessageInput, setCustomMessageInput] = React.useState("");
  const [copiedCustom, setCopiedCustom] = React.useState(false);

  const selectedOccasionObj =
    CUSTOM_OCCASIONS.find((o) => o.id === customOccasion) ||
    CUSTOM_OCCASIONS[1];

  const composedCustomText = React.useMemo(() => {
    const body = customMessageInput.trim() || selectedOccasionObj.defaultText;
    return `Hola Kimberly, te escribo desde la vitrina de Raíces Vivas.\n\nTipo de solicitud: ${selectedOccasionObj.label}\nDetalle: ${body}\n\n¿Me confirmas disponibilidad y entrega en Cali?`;
  }, [customMessageInput, selectedOccasionObj]);

  const customWaUrl = React.useMemo(
    () => whatsappLinkFor(meta, { customMessage: composedCustomText }),
    [meta, composedCustomText]
  );

  const handleCopyCustom = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(composedCustomText);
      setCopiedCustom(true);
      setTimeout(() => setCopiedCustom(false), 2000);
    }
  };

  return (
    <section
      id="encargos"
      className="cv-auto botanical-surface py-16 sm:py-28 bg-[#0B0D0B]"
    >
      <div className="relative z-10 container max-w-5xl">
        <div className="rounded-2xl border border-[#EAEDDD]/[0.1] bg-[#0F110F] p-5 sm:p-10 space-y-6 sm:space-y-7">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-mono tabular-nums tracking-wide text-[#9AB07B]">
              04 · Encargos a la medida
            </p>
            <h2 className="font-sans text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#F4F3EA] text-balance">
              Arma tu regalo botánico o cotización para{" "}
              <span className="font-display italic font-normal text-[#EAEDDD]">
                eventos
              </span>
            </h2>
            <p className="text-sm text-[#B3B8AC] leading-relaxed">
              Elige el motivo de tu solicitud, agrega una dedicatoria o cantidad
              aproximada y envía el mensaje listo al WhatsApp del taller.
            </p>
          </div>

          <div className="space-y-2.5">
            <span className="block text-xs font-medium text-[#E2E5D7]">
              ¿Para qué ocasión lo buscas?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CUSTOM_OCCASIONS.map((occ) => {
                const active = customOccasion === occ.id;
                return (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => setCustomOccasion(occ.id)}
                    className={cn(
                      "min-h-[48px] px-4 py-2.5 rounded-xl border text-xs font-medium text-left active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AB07B]",
                      active
                        ? "border-[#9AB07B]/75 bg-[#171F15] text-[#F4F3EA] font-semibold"
                        : "border-[#EAEDDD]/[0.1] bg-[#131613] text-[#B8BEB2] hover:border-[#EAEDDD]/[0.24] hover:text-white"
                    )}
                  >
                    {occ.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="custom-order-note"
              className="block text-xs font-medium text-[#E2E5D7]"
            >
              Detalles, aromas preferidos o fecha de entrega
            </label>
            <textarea
              id="custom-order-note"
              rows={3}
              enterKeyHint="done"
              value={customMessageInput}
              onChange={(e) => setCustomMessageInput(e.target.value)}
              placeholder={selectedOccasionObj.defaultText}
              className="w-full rounded-xl border border-[#EAEDDD]/[0.12] bg-[#131613] px-3.5 py-3 text-base sm:text-sm text-[#F4F3EA] placeholder:text-[#8C9284] focus:outline-none focus:border-[#9AB07B]/80 resize-none"
            />
          </div>

          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {customWaUrl && (
              <a
                href={customWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-[#EAEDDD] hover:bg-[#FBFBF2] active:scale-[0.98] text-[#15160F] text-sm font-semibold transition-all whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Enviar encargo por WhatsApp</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleCopyCustom}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl border border-[#EAEDDD]/[0.16] hover:bg-[#EAEDDD]/[0.06] active:scale-[0.98] text-[#E2E5D7] text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
            >
              {copiedCustom ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#9AB07B]" />
                  <span>Mensaje copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar mensaje</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
});

export function RaicesVivasBespokeHome({
  meta,
  products = BRAND_PRODUCTS,
  footer,
}: RaicesVivasBespokeHomeProps) {
  const catalog = products.length > 0 ? products : BRAND_PRODUCTS;

  const [categoryFilter, setCategoryFilter] =
    React.useState<CategoryFilter>("Todos");

  const [bagItems, setBagItems] = React.useState<BagLineItem[]>([]);
  const [bagOpen, setBagOpen] = React.useState(false);
  const [bagMounted, setBagMounted] = React.useState(false);
  const [activeModalProduct, setActiveModalProduct] =
    React.useState<ExtendedProductItem | null>(null);
  const [justAddedId, setJustAddedId] = React.useState<string | null>(null);
  const [toastInfo, setToastInfo] = React.useState<{
    title: string;
    variantLabel: string;
  } | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);
  const justAddedTimerRef = React.useRef<number | null>(null);
  const bagHydratedRef = React.useRef(false);

  const [avatarImgFailed, setAvatarImgFailed] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{
          key: string;
          productId: string;
          variantLabel: string;
          unitPriceCents: number;
          quantity: number;
          note?: string;
        }>;
        const restored: BagLineItem[] = [];
        for (const entry of parsed) {
          const prod = catalog.find((p) => p.id === entry.productId);
          if (prod && entry.quantity > 0) {
            const matchedVariant = prod.variants.find(
              (v) => v.label === entry.variantLabel
            );
            restored.push({
              key: entry.key,
              product: prod,
              variantLabel:
                entry.variantLabel ||
                prod.variants[0]?.label ||
                prod.weightLabel,
              unitPriceCents:
                matchedVariant?.priceCents ??
                entry.unitPriceCents ??
                prod.priceCents,
              quantity: entry.quantity,
              note: entry.note,
            });
          }
        }
        if (restored.length > 0) setBagItems(restored);
      }
    } catch {
      // Ignore storage errors
    } finally {
      bagHydratedRef.current = true;
    }
  }, [catalog]);

  React.useEffect(() => {
    if (!bagHydratedRef.current) return;
    try {
      const serializable = bagItems.map((i) => ({
        key: i.key,
        productId: i.product.id,
        variantLabel: i.variantLabel,
        unitPriceCents: i.unitPriceCents,
        quantity: i.quantity,
        note: i.note,
      }));
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage errors
    }
  }, [bagItems]);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (justAddedTimerRef.current) {
        window.clearTimeout(justAddedTimerRef.current);
      }
    };
  }, []);

  const totalBagCount = React.useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const bagSubtotalCents = React.useMemo(
    () =>
      bagItems.reduce(
        (sum, item) => sum + item.unitPriceCents * item.quantity,
        0
      ),
    [bagItems]
  );

  const heroWaUrl = React.useMemo(
    () =>
      whatsappLinkFor(meta, {
        customMessage:
          "Hola Kimberly, visité la vitrina de Raíces Vivas y me gustaría asesoría sobre los jabones de maracuyá y velas vegetales.",
      }),
    [meta]
  );

  const handleOpenBag = React.useCallback(() => {
    setToastInfo(null);
    setBagMounted(true);
    setBagOpen(true);
  }, []);

  const handleCloseBag = React.useCallback(() => {
    setBagOpen(false);
  }, []);

  const handleCloseModal = React.useCallback(() => {
    setActiveModalProduct(null);
  }, []);

  const handleSelectProduct = React.useCallback(
    (product: ExtendedProductItem) => {
      setActiveModalProduct(product);
    },
    []
  );

  const handleAddToBag = React.useCallback(
    (payload: {
      product: ExtendedProductItem;
      variant: ProductVariant;
      quantity: number;
      note?: string;
    }) => {
      const lineKey = `${payload.product.id}::${payload.variant.label}::${
        payload.note || ""
      }`;
      setBagItems((prev) => {
        const existing = prev.find((i) => i.key === lineKey);
        if (existing) {
          return prev.map((i) =>
            i.key === lineKey
              ? { ...i, quantity: Math.min(20, i.quantity + payload.quantity) }
              : i
          );
        }
        return [
          ...prev,
          {
            key: lineKey,
            product: payload.product,
            variantLabel: payload.variant.label,
            unitPriceCents: payload.variant.priceCents,
            quantity: payload.quantity,
            note: payload.note,
          },
        ];
      });

      setJustAddedId(payload.product.id);
      if (justAddedTimerRef.current) {
        window.clearTimeout(justAddedTimerRef.current);
      }
      justAddedTimerRef.current = window.setTimeout(() => {
        setJustAddedId((curr) => (curr === payload.product.id ? null : curr));
        justAddedTimerRef.current = null;
      }, 1400);

      setToastInfo({
        title: payload.product.title,
        variantLabel: payload.variant.label,
      });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToastInfo(null);
      }, 4200);
    },
    []
  );

  const handleQuickAdd = React.useCallback(
    (product: ExtendedProductItem) => {
      handleAddToBag({
        product,
        variant: product.variants[0] || {
          label: product.weightLabel,
          priceCents: product.priceCents,
        },
        quantity: 1,
      });
    },
    [handleAddToBag]
  );

  const handleAddVariant = React.useCallback(
    (product: ExtendedProductItem, variant: ProductVariant) => {
      handleAddToBag({
        product,
        variant,
        quantity: 1,
      });
    },
    [handleAddToBag]
  );

  const handleUpdateQty = React.useCallback((key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = React.useCallback((key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearBag = React.useCallback(() => {
    setBagItems([]);
  }, []);

  const filteredProducts = React.useMemo(() => {
    if (categoryFilter === "Todos") return catalog;
    return catalog.filter((p) => p.shortCategory === categoryFilter);
  }, [catalog, categoryFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-[#07080A] text-[#EAEDDD]">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#EAEDDD] focus:text-[#15160F] focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Saltar al contenido principal
      </a>

      <SiteHeader
        brandTitle="Raíces Vivas"
        bagCount={totalBagCount}
        onOpenBag={handleOpenBag}
      />

      <main
        id="contenido-principal"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        {/* ================================================================
            HERO — SpotlightRevealHero localizado para Raíces Vivas by Kim
        ================================================================ */}
        <SpotlightRevealHero
          id="inicio"
          ctaHref="#coleccion"
          ctaLine1="Explorar"
          ctaLine2="colección"
          secondaryHref={heroWaUrl}
          secondaryLabel="Asesoría por WhatsApp"
        />

        {/* ================================================================
            FRANJA EDITORIAL DE CONFIANZA BOTÁNICA
        ================================================================ */}
        <section
          aria-label="Pilares del taller"
          className="border-b border-[#EAEDDD]/[0.08] bg-[#07080A]"
        >
          <div className="container max-w-7xl py-6 sm:py-8">
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
              {TRUST_PILLARS.map((pillar) => (
                <div
                  key={pillar.value}
                  className="border-l border-[#EAEDDD]/[0.1] pl-3.5 sm:pl-4 space-y-0.5"
                >
                  <dt className="text-xs sm:text-[13px] font-medium text-[#F4F3EA]">
                    {pillar.value}
                  </dt>
                  <dd className="text-xs text-[#93998B] leading-snug">
                    {pillar.caption}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ================================================================
            SECTION 01 — Colección botánica
        ================================================================ */}
        <section
          id="coleccion"
          className="cv-auto py-16 sm:py-28 border-b border-[#EAEDDD]/[0.08] bg-[#07080A]"
        >
          <div className="container max-w-7xl space-y-9 sm:space-y-11">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-mono tabular-nums tracking-wide text-[#9AB07B]">
                  01 · Colección botánica
                </p>
                <h2 className="font-sans text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F4F3EA] text-balance">
                  Jabones, velas y rituales de{" "}
                  <span className="font-display italic font-normal text-[#EAEDDD]">
                    maracuyá
                  </span>
                </h2>
                <p className="text-sm sm:text-[15px] text-[#B3B8AC] leading-relaxed">
                  Fórmulas cortas curadas en frío y vertidas en vidrio ámbar
                  reutilizable. Despacho el mismo día en Cali · Envíos nacionales
                  en 2–4 días hábiles.
                </p>
              </div>

              {/* Minimal underline category tabs */}
              <div
                role="tablist"
                aria-label="Filtrar por categoría"
                className="flex items-center gap-5 sm:gap-6 border-b border-[#EAEDDD]/[0.1] max-w-full overflow-x-auto no-scrollbar self-start lg:self-auto"
              >
                {(
                  ["Todos", "Jabonería", "Velas", "Kits Ritual"] as const
                ).map((cat) => {
                  const active = categoryFilter === cat;
                  const count =
                    cat === "Todos"
                      ? catalog.length
                      : catalog.filter((p) => p.shortCategory === cat).length;
                  return (
                    <button
                      key={cat}
                      id={`tab-${cat}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls="coleccion-panel"
                      onClick={() => setCategoryFilter(cat)}
                      className={cn(
                        "relative min-h-[44px] pb-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-baseline gap-1.5 focus-visible:outline-none focus-visible:text-white",
                        active
                          ? "text-[#F6F6EE] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#EAEDDD]"
                          : "text-[#93998B] hover:text-[#EAEDDD]"
                      )}
                    >
                      <span>{cat}</span>
                      <span className="font-mono tabular-nums text-[11px] opacity-65">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              id="coleccion-panel"
              role="tabpanel"
              aria-labelledby={`tab-${categoryFilter}`}
            >
              {filteredProducts.length === 1 ? (
                <FilteredSpotlightCard
                  product={filteredProducts[0]}
                  onAddVariant={handleAddVariant}
                  onOpenDetail={handleSelectProduct}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      justAdded={justAddedId === product.id}
                      onQuickAdd={handleQuickAdd}
                      onOpenDetail={handleSelectProduct}
                    />
                  ))}
                </div>
              )}
            </div>

            {totalBagCount > 0 && (
              <div className="pt-5 border-t border-[#EAEDDD]/[0.08] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <p className="text-sm text-[#C5C8BC]">
                  Tienes{" "}
                  <span className="font-mono tabular-nums font-semibold text-[#F4F3EA]">
                    {totalBagCount}
                  </span>{" "}
                  {totalBagCount === 1
                    ? "pieza lista en tu bolsa."
                    : "piezas listas en tu bolsa."}
                </p>
                <button
                  type="button"
                  onClick={handleOpenBag}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#EAEDDD] hover:bg-[#FBFBF2] active:scale-[0.98] text-[#15160F] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Revisar bolsa y pedir</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ================================================================
            SECTION 02 — Activos botánicos
        ================================================================ */}
        <BotanicalActivesSection
          catalog={catalog}
          onSelectProduct={handleSelectProduct}
        />

        {/* ================================================================
            SECTION 03 — El Taller, Envases Circulares & Voces en Cali
        ================================================================ */}
        <section
          id="taller"
          className="cv-auto py-16 sm:py-28 border-b border-[#EAEDDD]/[0.08] bg-[#07080A]"
        >
          <div className="container max-w-7xl space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 items-stretch">
              {/* Kimberly's workshop identity */}
              <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#EAEDDD]/[0.09] bg-[#0D0F0D] p-6 sm:p-8 space-y-6">
                <div className="space-y-5">
                  <p className="text-xs font-mono tabular-nums tracking-wide text-[#9AB07B]">
                    03 · El taller en San Fernando
                  </p>

                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full overflow-hidden border border-[#EAEDDD]/[0.16] bg-[#151814] shrink-0">
                      {meta.avatarUrl && !avatarImgFailed ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={meta.avatarUrl}
                          alt="Kimberly, fundadora de Raíces Vivas en San Fernando, Cali"
                          width={64}
                          height={64}
                          loading="lazy"
                          decoding="async"
                          fetchPriority="low"
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarImgFailed(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center font-display text-lg text-[#EAEDDD]">
                          K
                        </div>
                      )}
                    </div>
                    <div>
                      <h2 className="font-sans text-2xl font-medium tracking-[-0.02em] text-[#F4F3EA] leading-snug">
                        Hecho por{" "}
                        <span className="font-display italic font-normal text-[#EAEDDD]">
                          Kimberly en Cali
                        </span>
                      </h2>
                      <p className="text-xs text-[#989F90] mt-0.5">
                        San Fernando · Vitrina aliada en El Gato Colectivo
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#B8BEB2] leading-relaxed">
                    Cada barra se corta y cura lentamente sobre madera natural
                    durante 28 días para lograr una espuma cremosa que limpia sin
                    resecar. Formulamos en lotes cortos para garantizar frescura
                    real y cero residuos plásticos en el agua.
                  </p>
                </div>

                <div className="pt-5 grid grid-cols-2 gap-4 text-xs border-t border-[#EAEDDD]/[0.08]">
                  <div>
                    <p className="text-[#93998B]">Entregas Cali</p>
                    <p className="text-[#ECEEE4] font-medium mt-0.5">
                      Domicilio el mismo día
                    </p>
                  </div>
                  <div>
                    <p className="text-[#93998B]">Pagos directos</p>
                    <p className="text-[#ECEEE4] font-medium mt-0.5">
                      Nequi · Daviplata · Bancolombia
                    </p>
                  </div>
                </div>
              </div>

              {/* Circularity return program */}
              <div
                id="circularidad"
                className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#EAEDDD]/[0.09] bg-[#0D0F0D] p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-4">
                  <p className="text-xs font-mono tabular-nums tracking-wide text-[#9AB07B]">
                    Programa de envases circulares
                  </p>
                  <h3 className="font-sans text-2xl font-medium tracking-[-0.02em] text-[#F4F3EA] leading-snug text-balance">
                    Devuelve tu frasco ámbar y recarga con{" "}
                    <span className="font-display italic font-normal text-[#EAEDDD]">
                      abono directo
                    </span>
                  </h3>
                  <p className="text-sm text-[#B8BEB2] leading-relaxed">
                    Si estás en Cali, entrega tu vaso de vidrio ámbar limpio en
                    los bazares de El Gato Colectivo o al mensajero en tu próximo
                    domicilio y recibe{" "}
                    <span className="font-mono tabular-nums text-[#D9AD5B] font-medium">
                      $ 4.000 COP
                    </span>{" "}
                    de descuento inmediato en tu recarga de cera de soya (queda
                    en{" "}
                    <span className="font-mono tabular-nums text-[#F4F3EA]">
                      $ 28.000 COP
                    </span>
                    ).
                  </p>
                </div>

                <div className="pt-5 border-t border-[#EAEDDD]/[0.08] flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#989F90]">
                    Aplica para velas de 140 g en Santiago de Cali
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const candle = catalog.find(
                        (p) => p.shortCategory === "Velas"
                      );
                      if (candle) setActiveModalProduct(candle);
                    }}
                    className="link-underline text-xs font-semibold text-[#EAEDDD] hover:text-white min-h-[44px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Pedir recarga de vela</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Local Cali customer voices */}
            <div className="pt-10 border-t border-[#EAEDDD]/[0.08] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <h3 className="font-sans text-xl font-medium tracking-[-0.02em] text-[#F4F3EA]">
                  Lo que dicen quienes usan nuestros rituales en Cali
                </h3>
                <p className="text-xs text-[#93998B]">
                  Voces de compradores en bazares y domicilios locales
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CUSTOMER_VOICES.map((voice) => (
                  <blockquote
                    key={voice.author}
                    className="rounded-2xl border border-[#EAEDDD]/[0.08] bg-[#0B0D0B] p-6 flex flex-col justify-between gap-5"
                  >
                    <p className="font-display italic text-[15px] text-[#D2D6CA] leading-relaxed">
                      “{voice.quote}”
                    </p>
                    <footer className="pt-3 border-t border-[#EAEDDD]/[0.07]">
                      <p className="text-xs font-semibold text-[#F4F3EA]">
                        {voice.author}
                      </p>
                      <p className="text-xs text-[#93998B] mt-0.5">
                        {voice.context}
                      </p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 04 — Encargos a la medida
        ================================================================ */}
        <CustomOrderSection meta={meta} />
      </main>

      {footer}

      {/* Actionable toast when adding to bag */}
      {toastInfo && !bagOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 z-40 sm:max-w-sm animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAEDDD]/[0.16] bg-[#0D100D]/98 px-4 py-2.5 shadow-2xl">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#F4F3EA] truncate">
                Agregado a tu bolsa
              </p>
              <p className="text-xs text-[#A9AFA2] truncate mt-0.5">
                {toastInfo.title} · {toastInfo.variantLabel}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleOpenBag}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#EAEDDD] hover:bg-[#FBFBF2] active:scale-[0.98] text-[#15160F] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                Ver bolsa
              </button>
              <button
                type="button"
                onClick={() => setToastInfo(null)}
                aria-label="Cerrar notificación"
                className="h-11 w-11 inline-flex items-center justify-center rounded-xl text-[#989F90] hover:text-white active:scale-[0.95] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile thumb-zone floating bag summary bar when items are in bag */}
      {totalBagCount > 0 && !bagOpen && !toastInfo && (
        <div className="sm:hidden fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] inset-x-4 z-40 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <button
            type="button"
            onClick={handleOpenBag}
            aria-label={`Revisar tu bolsa con ${totalBagCount} ${
              totalBagCount === 1 ? "pieza" : "piezas"
            }, total ${formatCOP(bagSubtotalCents)} COP`}
            className="w-full flex items-center justify-between gap-3 min-h-[52px] rounded-2xl border border-[#EAEDDD]/[0.18] bg-[#0D100D]/96 backdrop-blur-md px-4 py-2.5 shadow-2xl active:scale-[0.99] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ShoppingBag
                className="h-4 w-4 text-[#9AB07B] shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-[#EAEDDD] truncate">
                {totalBagCount} {totalBagCount === 1 ? "pieza" : "piezas"} ·{" "}
                <span className="font-mono tabular-nums font-semibold text-[#F4F3EA]">
                  {formatCOP(bagSubtotalCents)} COP
                </span>
              </span>
            </div>
            <span className="shrink-0 px-3 py-1.5 rounded-lg bg-[#EAEDDD] text-[#15160F] text-xs font-semibold">
              Ver bolsa
            </span>
          </button>
        </div>
      )}

      {activeModalProduct && (
        <ProductDetailModal
          meta={meta}
          product={activeModalProduct}
          onClose={handleCloseModal}
          onAddToBag={handleAddToBag}
        />
      )}

      {bagMounted && (
        <BagDrawer
          meta={meta}
          open={bagOpen}
          items={bagItems}
          onClose={handleCloseBag}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearBag={handleClearBag}
        />
      )}
    </div>
  );
}
