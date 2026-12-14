"use client";

import * as React from "react";
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { cn, formatCOP } from "@/lib/utils";
import type { ExtendedProductItem } from "@/lib/brand-data";
import { whatsappLinkFor, type TenantMeta } from "@/lib/tenant-helpers";

export interface BagLineItem {
  key: string;
  product: ExtendedProductItem;
  variantLabel: string;
  unitPriceCents: number;
  quantity: number;
  note?: string;
}

export interface BagDrawerProps {
  meta: TenantMeta;
  open: boolean;
  items: BagLineItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

const FREE_DELIVERY_THRESHOLD_CENTS = 7000000; // $70.000 COP

export function BagDrawer({
  meta,
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [deliveryMode, setDeliveryMode] = React.useState<
    "cali" | "nacional" | "bazar"
  >("cali");
  const [customerName, setCustomerName] = React.useState("");
  const [customerArea, setCustomerArea] = React.useState("");
  const [orderRef, setOrderRef] = React.useState<string>("");
  const [receiptConfirmed, setReceiptConfirmed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const panelRef = React.useRef<HTMLDivElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (items.length > 0 && !orderRef) {
      setOrderRef(`RV-${String(Math.floor(1000 + Math.random() * 9000))}`);
    } else if (items.length === 0) {
      setOrderRef("");
      setReceiptConfirmed(false);
    }
  }, [items.length, orderRef]);

  React.useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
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
  }, [open, onClose]);

  const subtotalCents = React.useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.unitPriceCents * item.quantity,
        0
      ),
    [items]
  );

  const remainingForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD_CENTS - subtotalCents
  );

  const deliveryLabels: Record<"cali" | "nacional" | "bazar", string> = {
    cali: "Domicilio en Santiago de Cali",
    nacional: "Envío nacional (Inter Rapidísimo / Servientrega)",
    bazar: "Retiro en bazar El Gato Colectivo (Cali)",
  };

  const orderMessage = React.useMemo(() => {
    const code = orderRef || "RV-2026";
    const lines = items
      .map((item) => {
        const lineTotal = formatCOP(item.unitPriceCents * item.quantity);
        const noteSuffix = item.note ? ` [Nota: ${item.note}]` : "";
        return `• ${item.quantity}x ${item.product.title} (${item.variantLabel}) — ${lineTotal} COP${noteSuffix}`;
      })
      .join("\n");

    const clientMeta = [
      customerName.trim() ? `Nombre: ${customerName.trim()}` : null,
      customerArea.trim() ? `Barrio / Ciudad: ${customerArea.trim()}` : null,
      `Entrega: ${deliveryLabels[deliveryMode]}`,
    ]
      .filter(Boolean)
      .join("\n");

    return `Hola Kimberly, te envío el pedido #${code} desde la vitrina de Raíces Vivas:\n\n${lines}\n\nTotal estimado: ${formatCOP(
      subtotalCents
    )} COP\n${clientMeta}\n\n¿Me confirmas disponibilidad y datos de pago (Nequi / Bancolombia)?`;
  }, [items, orderRef, customerName, customerArea, deliveryMode, subtotalCents]);

  const waOrderUrl = React.useMemo(() => {
    if (items.length === 0) return null;
    return whatsappLinkFor(meta, { customMessage: orderMessage });
  }, [items.length, meta, orderMessage]);

  const handleCopySummary = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      setReceiptConfirmed(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tu bolsa de pedido"
      className="fixed inset-0 z-50 flex justify-end bg-black/80 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-[100dvh] bg-[#0A0C0A] border-l border-[#EAEDDD]/[0.12] text-[#EAEDDD] flex flex-col justify-between shadow-2xl"
      >
        {/* Top bar */}
        <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-[#EAEDDD]/[0.08] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag
              className="h-4 w-4 text-[#9AB07B]"
              aria-hidden="true"
            />
            <h2 className="font-sans text-lg font-medium tracking-[-0.015em] text-[#F4F3EA]">
              Tu bolsa
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#989F90]">
              ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar bolsa"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAEDDD]/[0.12] text-[#C5C8BC] hover:text-white active:scale-[0.95] hover:bg-[#EAEDDD]/[0.06] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AB07B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5 space-y-6">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-xl border border-[#EAEDDD]/[0.1] bg-[#121512] flex items-center justify-center text-[#989F90]">
                <Package className="h-5 w-5" />
              </div>
              <p className="font-sans text-base font-medium text-[#F4F3EA]">
                Tu bolsa está vacía
              </p>
              <p className="text-xs text-[#989F90] max-w-xs mx-auto leading-relaxed">
                Explora nuestras barras saponificadas en frío, velas de cera de
                soya y kits botánicos para armar tu pedido.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-flex items-center justify-center min-h-[46px] px-5 py-2.5 rounded-xl border border-[#EAEDDD]/[0.16] text-xs font-medium text-[#EAEDDD] hover:bg-[#EAEDDD]/[0.06] active:scale-[0.98] transition-all cursor-pointer"
              >
                Ver colección
              </button>
            </div>
          ) : (
            <>
              {/* Free Cali delivery progress */}
              <div className="p-3.5 rounded-xl bg-[#111411] border border-[#EAEDDD]/[0.08] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  {remainingForFreeDelivery > 0 ? (
                    <span className="text-[#C5C8BC]">
                      Te faltan{" "}
                      <strong className="font-mono tabular-nums text-[#D9AD5B]">
                        {formatCOP(remainingForFreeDelivery)}
                      </strong>{" "}
                      para domicilio sin costo en Cali
                    </span>
                  ) : (
                    <span className="text-[#9AB07B] font-medium">
                      Calificas para domicilio sin costo en Santiago de Cali
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#EAEDDD]/[0.09] overflow-hidden">
                  <div
                    className="h-full bg-[#9AB07B] transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (subtotalCents / FREE_DELIVERY_THRESHOLD_CENTS) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Itemized list */}
              <ul className="divide-y divide-[#EAEDDD]/[0.08]">
                {items.map((item) => (
                  <li key={item.key} className="py-4 first:pt-0 flex gap-3.5">
                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-[#131613] border border-[#EAEDDD]/[0.09] shrink-0">
                      {item.product.photos[0]?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.product.photos[0].url}
                          alt={item.product.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-[#8C9284]">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-[#F4F3EA] leading-snug line-clamp-2 pt-0.5">
                          {item.product.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Quitar ${item.product.title}`}
                          className="h-11 w-11 -mr-2.5 -mt-2 inline-flex items-center justify-center rounded-xl text-[#93998B] hover:text-rose-400 active:scale-[0.94] transition-all cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="text-xs text-[#989F90] mt-0.5 truncate">
                        {item.variantLabel}
                      </p>
                      {item.note && (
                        <p className="text-[11px] text-[#B8BEB2] mt-1">
                          Nota: {item.note}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-xl border border-[#EAEDDD]/[0.12] bg-[#121512]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Restar una unidad"
                            className="h-11 w-11 inline-flex items-center justify-center text-[#C5C8BC] hover:text-white active:scale-[0.94] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono tabular-nums text-xs font-medium text-[#F4F3EA]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Sumar una unidad"
                            className="h-11 w-11 inline-flex items-center justify-center text-[#C5C8BC] hover:text-white active:scale-[0.94] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-mono tabular-nums text-sm font-medium text-[#F4F3EA]">
                          {formatCOP(item.unitPriceCents * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Delivery selector & client details */}
              <div className="pt-4 border-t border-[#EAEDDD]/[0.08] space-y-4">
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-[#E2E5D7]">
                    Modalidad de entrega
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#111411] border border-[#EAEDDD]/[0.09]">
                    {(
                      [
                        { id: "cali", label: "Cali" },
                        { id: "nacional", label: "Nacional" },
                        { id: "bazar", label: "Bazar" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDeliveryMode(opt.id)}
                        className={cn(
                          "min-h-[44px] rounded-lg text-xs font-medium active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap",
                          deliveryMode === opt.id
                            ? "bg-[#EAEDDD] text-[#15160F] font-semibold"
                            : "text-[#AEB4A7] hover:text-white"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="bag-customer-name"
                      className="block text-xs text-[#AEB4A7]"
                    >
                      Tu nombre (opcional)
                    </label>
                    <input
                      id="bag-customer-name"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ej. Camila Rojas"
                      className="w-full min-h-[44px] rounded-xl border border-[#EAEDDD]/[0.12] bg-[#121512] px-3.5 py-2.5 text-base sm:text-xs text-[#F4F3EA] placeholder:text-[#8C9284] focus:outline-none focus:border-[#9AB07B]/80"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="bag-customer-area"
                      className="block text-xs text-[#AEB4A7]"
                    >
                      Barrio o ciudad
                    </label>
                    <input
                      id="bag-customer-area"
                      type="text"
                      autoComplete="address-level2"
                      enterKeyHint="done"
                      value={customerArea}
                      onChange={(e) => setCustomerArea(e.target.value)}
                      placeholder="Ej. San Fernando, Cali"
                      className="w-full min-h-[44px] rounded-xl border border-[#EAEDDD]/[0.12] bg-[#121512] px-3.5 py-2.5 text-base sm:text-xs text-[#F4F3EA] placeholder:text-[#8C9284] focus:outline-none focus:border-[#9AB07B]/80"
                    />
                  </div>
                </div>

                {deliveryMode === "cali" && !customerArea.trim() && (
                  <p className="text-xs text-[#93998B]">
                    Agregar tu barrio agiliza la confirmación del domicilio el
                    mismo día en Cali.
                  </p>
                )}

                {receiptConfirmed && orderRef && (
                  <div
                    role="status"
                    className="p-4 rounded-xl bg-[#141A13] border border-[#9AB07B]/45 space-y-1.5"
                  >
                    <p className="text-xs font-semibold text-[#BBD2A2]">
                      Comprobante preparado · Pedido #{orderRef}
                    </p>
                    <p className="text-xs text-[#C5C8BC] leading-relaxed">
                      Tu orden quedó lista para confirmar con Kimberly por
                      WhatsApp. Pago directo por Nequi, Daviplata o Bancolombia.
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* One-step checkout footer */}
        {items.length > 0 && (
          <div className="shrink-0 px-5 sm:px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#EAEDDD]/[0.08] bg-[#070907] space-y-2.5">
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between text-[#989F90]">
                <span>Entrega</span>
                <span>
                  {deliveryMode === "cali" && remainingForFreeDelivery === 0
                    ? "Gratis en Cali"
                    : deliveryMode === "bazar"
                    ? "Retiro sin costo"
                    : "A coordinar"}
                </span>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-sm font-medium text-[#EAEDDD]">
                  Total estimado
                </span>
                <span className="font-mono tabular-nums text-lg font-medium text-[#F4F3EA]">
                  {formatCOP(subtotalCents)} COP
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {waOrderUrl && (
                <a
                  href={waOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setReceiptConfirmed(true)}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#EAEDDD] hover:bg-[#FBFBF2] active:scale-[0.98] text-[#15160F] text-xs font-semibold transition-all whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Enviar pedido {orderRef ? `#${orderRef}` : ""} por WhatsApp
                  </span>
                </a>
              )}
              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#EAEDDD]/[0.14] text-xs font-medium text-[#D5D9CD] hover:bg-[#EAEDDD]/[0.06] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#9AB07B]" />
                    <span>Resumen copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar resumen del pedido</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onClearBag}
              className="w-full inline-flex items-center justify-center min-h-[44px] text-center text-xs text-[#93998B] hover:text-[#EAEDDD] transition-colors cursor-pointer"
            >
              Vaciar bolsa
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
