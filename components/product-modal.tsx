"use client";

import * as React from "react";
import {
  Check,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { cn, formatCOP } from "@/lib/utils";
import type { ExtendedProductItem, ProductVariant } from "@/lib/brand-data";
import { whatsappLinkFor, type TenantMeta } from "@/lib/tenant-helpers";

export interface ProductDetailModalProps {
  meta: TenantMeta;
  product: ExtendedProductItem;
  onClose: () => void;
  onAddToBag: (payload: {
    product: ExtendedProductItem;
    variant: ProductVariant;
    quantity: number;
    note?: string;
  }) => void;
}

export function ProductDetailModal({
  meta,
  product,
  onClose,
  onAddToBag,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = React.useState<ProductVariant>(
    product.variants[0] || {
      label: product.weightLabel,
      priceCents: product.priceCents,
    }
  );
  const [quantity, setQuantity] = React.useState(1);
  const [note, setNote] = React.useState("");
  const [imgFailed, setImgFailed] = React.useState(false);
  const [justAdded, setJustAdded] = React.useState(false);

  const dialogRef = React.useRef<HTMLDivElement>(null);
  const mobileCloseBtnRef = React.useRef<HTMLButtonElement>(null);
  const desktopCloseBtnRef = React.useRef<HTMLButtonElement>(null);
  const closeTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const visibleClose =
      mobileCloseBtnRef.current &&
      mobileCloseBtnRef.current.offsetParent !== null
        ? mobileCloseBtnRef.current
        : desktopCloseBtnRef.current;
    visibleClose?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const unitPriceCents = selectedVariant.priceCents;
  const subtotalCents = unitPriceCents * quantity;
  const photoUrl = product.photos[0]?.url;

  const directWaUrl = React.useMemo(() => {
    const noteLine = note.trim() ? `\nNota: ${note.trim()}` : "";
    return whatsappLinkFor(meta, {
      customMessage: `Hola Kimberly, quisiera encargar "${product.title}" — ${selectedVariant.label} (x${quantity}, ${formatCOP(
        subtotalCents
      )} COP).${noteLine}\n¿Me confirmas disponibilidad en Cali o despacho nacional?`,
    });
  }, [meta, product.title, selectedVariant.label, quantity, subtotalCents, note]);

  const handleAdd = () => {
    onAddToBag({
      product,
      variant: selectedVariant,
      quantity,
      note: note.trim() || undefined,
    });
    setJustAdded(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      closeTimerRef.current = null;
      onClose();
    }, 450);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/82 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[92dvh] sm:max-h-[90dvh] flex flex-col rounded-t-2xl sm:rounded-2xl border-t sm:border border-[#EAEDDD]/[0.12] bg-[#0B0D0B] text-[#EAEDDD] shadow-2xl overflow-hidden"
      >
        {/* Mobile sheet drag handle + persistent top bar */}
        <div className="sm:hidden shrink-0 border-b border-[#EAEDDD]/[0.08] bg-[#0B0D0B] px-5 pt-2.5 pb-2">
          <div
            aria-hidden="true"
            className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#EAEDDD]/20"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#989F90] truncate">
              {product.shortCategory} · {product.weightLabel}
            </span>
            <button
              ref={mobileCloseBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle de producto"
              className="inline-flex h-11 w-11 -mr-1.5 items-center justify-center rounded-xl border border-[#EAEDDD]/[0.12] bg-[#131613] text-[#DCE0D2] hover:text-white active:scale-[0.95] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AB07B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Desktop floating close button */}
        <button
          ref={desktopCloseBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle de producto"
          className="hidden sm:inline-flex absolute top-4 right-4 z-10 h-11 w-11 items-center justify-center rounded-xl border border-[#EAEDDD]/[0.14] bg-[#0B0D0B]/92 text-[#C5C8BC] hover:text-white hover:bg-[#EAEDDD]/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AB07B]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left gallery column */}
            <div className="md:col-span-5 bg-[#111411] border-b md:border-b-0 md:border-r border-[#EAEDDD]/[0.08] flex flex-col justify-between">
              <div className="relative aspect-[16/10] sm:aspect-square w-full overflow-hidden bg-[#111411]">
                {photoUrl && !imgFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoUrl}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#171C16] to-[#0B0D0B] text-[#989F90] p-6 text-center">
                    <Package className="h-8 w-8 text-[#9AB07B]" />
                    <span className="text-xs font-medium">{product.title}</span>
                  </div>
                )}
              </div>

              <div className="hidden md:block p-5 space-y-2.5 border-t border-[#EAEDDD]/[0.07] text-xs">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[#93998B] shrink-0">Notas</span>
                  <span className="text-[#DCE0D2] text-right">
                    {product.aromaNotes}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 pt-2 border-t border-[#EAEDDD]/[0.07]">
                  <span className="text-[#93998B] shrink-0">Proceso</span>
                  <span className="text-[#DCE0D2] text-right">
                    {product.curingNote}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 pt-2 border-t border-[#EAEDDD]/[0.07]">
                  <span className="text-[#93998B] shrink-0">Ideal para</span>
                  <span className="text-[#DCE0D2] text-right">
                    {product.skinType}
                  </span>
                </div>
              </div>
            </div>

            {/* Right purchase configuration column */}
            <div className="md:col-span-7 p-5 sm:p-7 space-y-5">
              <div>
                <p className="hidden sm:block text-xs text-[#989F90]">
                  {product.shortCategory} · {product.weightLabel} · Disponible en
                  lote actual
                </p>
                <h2
                  id="product-modal-title"
                  className="sm:mt-1.5 font-sans text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[#F4F3EA] leading-snug sm:pr-10"
                >
                  {product.title}
                </h2>
                <p className="mt-1.5 font-mono tabular-nums text-xl font-medium text-[#F4F3EA]">
                  {formatCOP(unitPriceCents)}{" "}
                  <span className="text-xs font-sans font-normal text-[#989F90]">
                    COP · {selectedVariant.note || "por unidad"}
                  </span>
                </p>
              </div>

              <p className="text-sm text-[#B8BEB2] leading-relaxed">
                {product.description}
              </p>

              {/* Dynamic price variant selector */}
              <div className="space-y-2 pt-3 border-t border-[#EAEDDD]/[0.08]">
                <span className="block text-xs font-medium text-[#E2E5D7]">
                  Presentación y precio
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
                          "w-full text-left px-3.5 py-2.5 min-h-[48px] rounded-xl border text-xs active:scale-[0.99] transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AB07B]",
                          active
                            ? "border-[#9AB07B]/75 bg-[#171F15] text-[#F4F3EA]"
                            : "border-[#EAEDDD]/[0.1] bg-[#121512] text-[#C2C6BA] hover:border-[#EAEDDD]/[0.24] hover:text-white"
                        )}
                      >
                        <div className="min-w-0">
                          <span className="font-medium block truncate">
                            {variant.label}
                          </span>
                          {variant.note && (
                            <span
                              className={cn(
                                "text-[11px] block mt-0.5",
                                active ? "text-[#BBD2A2]" : "text-[#93998B]"
                              )}
                            >
                              {variant.note}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono tabular-nums font-medium text-[#F4F3EA]">
                            {formatCOP(variant.priceCents)}
                          </span>
                          {active && (
                            <Check
                              className="h-3.5 w-3.5 text-[#9AB07B]"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & optional note (16px on mobile) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-3 border-t border-[#EAEDDD]/[0.08] items-end">
                <div className="sm:col-span-5 space-y-1.5">
                  <span className="block text-xs font-medium text-[#E2E5D7]">
                    Cantidad
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-[#EAEDDD]/[0.12] bg-[#121512]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Reducir cantidad"
                      className="h-11 w-11 inline-flex items-center justify-center text-[#C5C8BC] hover:text-white active:scale-[0.95] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center font-mono tabular-nums text-sm font-medium text-[#F4F3EA]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(12, q + 1))}
                      aria-label="Aumentar cantidad"
                      className="h-11 w-11 inline-flex items-center justify-center text-[#C5C8BC] hover:text-white active:scale-[0.95] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-1.5">
                  <label
                    htmlFor="product-custom-note"
                    className="block text-xs font-medium text-[#E2E5D7]"
                  >
                    Nota o dedicatoria (opcional)
                  </label>
                  <input
                    id="product-custom-note"
                    type="text"
                    enterKeyHint="done"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ej. Empaque para regalo..."
                    className="w-full min-h-[44px] rounded-xl border border-[#EAEDDD]/[0.12] bg-[#121512] px-3.5 py-2.5 text-base sm:text-xs text-[#F4F3EA] placeholder:text-[#8C9284] focus:outline-none focus:border-[#9AB07B]/80"
                  />
                </div>
              </div>

              {/* Mobile product technical notes */}
              <div className="md:hidden p-4 rounded-xl border border-[#EAEDDD]/[0.08] bg-[#111411] space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[#93998B] shrink-0">Notas</span>
                  <span className="text-[#DCE0D2] text-right">
                    {product.aromaNotes}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 pt-2 border-t border-[#EAEDDD]/[0.07]">
                  <span className="text-[#93998B] shrink-0">Proceso</span>
                  <span className="text-[#DCE0D2] text-right">
                    {product.curingNote}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 pt-2 border-t border-[#EAEDDD]/[0.07]">
                  <span className="text-[#93998B] shrink-0">Ideal para</span>
                  <span className="text-[#DCE0D2] text-right">
                    {product.skinType}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky bottom purchase bar */}
        <div className="shrink-0 border-t border-[#EAEDDD]/[0.09] bg-[#070907] px-5 sm:px-7 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-2.5">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-[#989F90]">Subtotal estimado</span>
            <span className="font-mono tabular-nums text-base font-medium text-[#F4F3EA]">
              {formatCOP(subtotalCents)} COP
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#EAEDDD] hover:bg-[#FBFBF2] active:scale-[0.98] text-[#15160F] text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAEDDD]"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Agregado a la bolsa</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>Agregar a la bolsa</span>
                </>
              )}
            </button>

            {directWaUrl && (
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl border border-[#EAEDDD]/[0.16] bg-transparent hover:bg-[#EAEDDD]/[0.06] active:scale-[0.98] text-[#EAEDDD] text-xs font-medium transition-all whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-[#9AB07B]" />
                <span>Pedir por WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
