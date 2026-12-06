export type OrderStatus = "pending" | "confirmed" | "cancelled" | "expired" | "dispatched" | "delivered" | "refused";
export type RiskLevel = "low" | "medium" | "high";
export type Item = { name: string; qty: number; price?: number };

export type Order = {
  id: string;
  code: string;
  store_id: string;
  customer_name: string;
  phone: string;
  address: string;
  city: string;
  items: Item[];
  amount: number;
  source: string;
  status: OrderStatus;
  risk_score: number;
  risk_level: RiskLevel;
  risk_reasons: string[];
  raw_message: string | null;
  ai_parsed: boolean;
  confirm_token: string;
  delivery_token: string;
  customer_note: string | null;
  confirmed_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Store = {
  id: string;
  name: string;
  category: string | null;
  city: string | null;
  owner_id: string;
  webhook_key: string;
  confirm_window_hours: number;
  return_cost: number;
};

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function rs(n: number) {
  return "Rs " + Math.round(n).toLocaleString("en-PK");
}

/** Normalise any Pakistani mobile to +923XXXXXXXXX. Returns input trimmed if it can't. */
export function normalizePhone(input: string) {
  const d = (input || "").replace(/[^\d]/g, "");
  if (/^03\d{9}$/.test(d)) return "+92" + d.slice(1);
  if (/^923\d{9}$/.test(d)) return "+" + d;
  if (/^3\d{9}$/.test(d)) return "+92" + d;
  if (/^00923\d{9}$/.test(d)) return "+" + d.slice(2);
  return (input || "").trim();
}

export function prettyPhone(p: string) {
  const m = /^\+92(3\d{2})(\d{7})$/.exec(p);
  return m ? `0${m[1]} ${m[2]}` : p;
}

export function waNumber(p: string) {
  return p.replace(/[^\d]/g, "");
}

const TZ = "Asia/Karachi";
export function fmtDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso));
}
export function timeAgo(iso: string, now = Date.now()) {
  const s = Math.round((now - new Date(iso).getTime()) / 1000);
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
}
export function timeLeft(iso: string | null, now = Date.now()) {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return "window closed";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
}

export const STATUS: Record<OrderStatus, { label: string; tone: "neutral" | "ok" | "warn" | "bad" | "accent" }> = {
  pending: { label: "Awaiting reply", tone: "warn" },
  confirmed: { label: "Confirmed", tone: "ok" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  expired: { label: "No reply, held", tone: "neutral" },
  dispatched: { label: "Out for delivery", tone: "accent" },
  delivered: { label: "Delivered", tone: "ok" },
  refused: { label: "Refused", tone: "bad" },
};

export const SOURCE_LABEL: Record<string, string> = {
  manual: "Manual",
  whatsapp: "WhatsApp (AI)",
  shopify: "Shopify",
  woocommerce: "WooCommerce",
  api: "API",
  csv: "CSV",
};

export function itemsSummary(items: Item[]) {
  if (!items?.length) return "—";
  return items.map((i) => `${i.qty > 1 ? i.qty + "× " : ""}${i.name}`).join(", ");
}

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}
