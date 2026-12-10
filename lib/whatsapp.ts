export const ADMIN_WHATSAPP = "6282295983438";

export function normalizeWhatsAppNumber(raw?: string | null): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return ADMIN_WHATSAPP;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export function formatWhatsAppDisplay(raw?: string | null): string {
  const normalized = normalizeWhatsAppNumber(raw);
  const local = normalized.slice(2);
  if (local.length >= 10) {
    return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`;
  }
  return `+${normalized}`;
}