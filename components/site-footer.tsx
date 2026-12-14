import { Instagram, Mail, MessageCircle } from "lucide-react";
import {
  extractInstagramHandle,
  whatsappLinkFor,
  type TenantMeta,
} from "@/lib/tenant-helpers";

export function SiteFooter({ meta }: { meta: TenantMeta }) {
  const waUrl = whatsappLinkFor(meta, { greeting: true });
  const rawInstagram =
    meta.briefAnswers?.instagram || meta.briefAnswers?.redes?.instagram;
  const igHandle = extractInstagramHandle(rawInstagram);
  const igUrl = igHandle ? `https://instagram.com/${igHandle}` : null;
  const metodosPago =
    Array.isArray(meta.briefAnswers?.metodosPago) &&
    meta.briefAnswers.metodosPago.length > 0
      ? (meta.briefAnswers.metodosPago as string[]).join(" · ")
      : "Nequi · Daviplata · Bancolombia · Efectivo en bazares";

  return (
    <footer className="cv-auto botanical-surface relative border-t border-[#EAEDDD]/[0.08] bg-[#050607] text-[#B3B8AC] pb-safe">
      <div className="relative z-10 container max-w-7xl py-14 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#EAEDDD]/[0.08]">
          {/* Col 1: Brand identity & direct workshop channels */}
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-1">
              <a
                href="#inicio"
                className="font-display text-xl font-semibold tracking-tight text-[#F4F3EA] hover:text-white transition-colors inline-flex items-center min-h-[44px]"
              >
                {meta.title}
              </a>
              <p className="text-xs text-[#93998B]">
                {meta.ciudad || "San Fernando, Cali"} · Valle del Cauca, Colombia
              </p>
            </div>

            <p className="text-sm text-[#B3B8AC] leading-relaxed max-w-sm">
              {meta.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 pt-2 text-xs">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 min-h-[44px] font-medium text-[#EAEDDD] hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#9AB07B]" aria-hidden="true" />
                  <span>WhatsApp directo</span>
                </a>
              )}
              {igUrl && igHandle && (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 min-h-[44px] font-medium text-[#C5C8BC] hover:text-white"
                >
                  <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>@{igHandle}</span>
                </a>
              )}
              {meta.email && (
                <a
                  href={`mailto:${meta.email}`}
                  className="link-underline inline-flex items-center gap-1.5 min-h-[44px] font-medium text-[#C5C8BC] hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{meta.email}</span>
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Section links */}
          <div className="md:col-span-3 space-y-2">
            <h2 className="text-xs font-semibold text-[#F4F3EA]">Navegación</h2>
            <ul className="space-y-0.5 text-sm">
              {[
                { label: "Inicio", href: "#inicio" },
                { label: "Colección botánica", href: "#coleccion" },
                { label: "Botánica natural", href: "#botanica" },
                { label: "El taller y circularidad", href: "#taller" },
                { label: "Encargos a la medida", href: "#encargos" },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="link-underline inline-flex items-center min-h-[44px] text-[#AEB4A7] hover:text-[#F4F3EA]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Logistics & payment transparency */}
          <div className="md:col-span-4 space-y-3 text-sm leading-relaxed">
            <h2 className="text-xs font-semibold text-[#F4F3EA]">
              Entregas y pagos
            </h2>
            <p className="text-[#AEB4A7]">
              Domicilios el mismo día en Santiago de Cali y envíos protegidos a
              toda Colombia (2–4 días hábiles) por Inter Rapidísimo y
              Servientrega.
            </p>
            <p className="text-xs text-[#D5D9CD]">
              Pagos sin intermediarios: {metodosPago}
            </p>
            <div className="pt-3 border-t border-[#EAEDDD]/[0.08] flex items-center justify-between gap-4 text-xs">
              <span className="text-[#93998B]">Vitrina aliada</span>
              <a
                href="https://gatocolectivo.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline font-medium text-[#EAEDDD] hover:text-white min-h-[44px] inline-flex items-center"
              >
                El Gato Colectivo · Cali
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#8D9386]">
          <p>
            © {new Date().getFullYear()} {meta.title} · Santiago de Cali,
            Colombia.
          </p>
          <p>Formulación vegetal en pequeños lotes · San Fernando</p>
        </div>
      </div>
    </footer>
  );
}
