import { normalizeWhatsAppUrl } from "@/lib/utils";

export type TenantMeta = {
  title: string;
  description: string;
  avatarUrl: string | null;
  whatsappPhone: string | null;
  email?: string | null;
  ciudad: string | null;
  subdomain: string;
  customDomain: string | null;
  briefAnswers?: Record<string, any> | null;
};

export function extractInstagramHandle(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const clean = raw
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?instagram\.com\//, "")
    .replace(/\/.*$/, "")
    .trim();
  return clean && clean.toLowerCase() !== "no" ? clean : null;
}

export function whatsappLinkFor(
  meta: TenantMeta,
  opts: { greeting?: boolean; customMessage?: string } = {}
): string | null {
  if (!meta.whatsappPhone) return null;
  const greeting =
    opts.customMessage ||
    (opts.greeting
      ? `¡Hola ${meta.title}! Vi tu vitrina en El Gato Colectivo y me gustaría consultar información sobre tus creaciones.`
      : undefined);
  return normalizeWhatsAppUrl(meta.whatsappPhone, greeting);
}
