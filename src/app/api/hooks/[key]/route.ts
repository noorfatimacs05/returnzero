import { NextResponse } from "next/server";
import { createAnonClient } from "@/lib/supabase/server";
import { normalizePhone, type Item } from "@/lib/utils";

type Any = Record<string, unknown>;
const s = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const n = (v: unknown) => Math.round(parseFloat(s(v)) || 0);

/** Accepts Shopify "orders/create", WooCommerce "order.created", or a simple generic JSON. */
function normalize(body: Any, headers: Headers) {
  const isShopify = headers.has("x-shopify-topic") || ("line_items" in body && "total_price" in body);
  const isWoo = headers.has("x-wc-webhook-topic") || ("billing" in body && "line_items" in body && "total" in body);
  if (isShopify) {
    const a = (body.shipping_address || body.billing_address || {}) as Any;
    const items = ((body.line_items as Any[]) || []).map((i) => ({ name: s(i.title || i.name), qty: n(i.quantity) || 1, price: n(i.price) }));
    return { source: "shopify", name: s(a.name) || `${s(a.first_name)} ${s(a.last_name)}`.trim(), phone: s(a.phone || body.phone), address: [s(a.address1), s(a.address2)].filter(Boolean).join(", "), city: s(a.city), items, amount: n(body.total_price) };
  }
  if (isWoo) {
    const a = ((body.shipping as Any)?.address_1 ? body.shipping : body.billing) as Any;
    const b = (body.billing || {}) as Any;
    const items = ((body.line_items as Any[]) || []).map((i) => ({ name: s(i.name), qty: n(i.quantity) || 1, price: n(i.price) }));
    return { source: "woocommerce", name: `${s(a.first_name)} ${s(a.last_name)}`.trim(), phone: s(b.phone || a.phone), address: [s(a.address_1), s(a.address_2)].filter(Boolean).join(", "), city: s(a.city), items, amount: n(body.total) };
  }
  const items = Array.isArray(body.items) ? (body.items as Any[]).map((i) => ({ name: s(i.name), qty: n(i.qty || i.quantity) || 1, price: n(i.price) })) : [];
  return { source: "api", name: s(body.customer_name || body.name), phone: s(body.phone), address: s(body.address), city: s(body.city), items, amount: n(body.amount || body.total) };
}

// Shops on other domains post here from the browser; the secret key in the URL is the only credential.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-Shopify-Topic, X-WC-Webhook-Topic" };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: CORS });

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function POST(req: Request, ctx: RouteContext<"/api/hooks/[key]">) {
  const { key } = await ctx.params;
  if (!/^[0-9a-f]{32}$/.test(key)) return json({ error: "Invalid store key" }, 401);
  let body: Any;
  try { body = await req.json(); } catch { return json({ error: "Body must be JSON" }, 400); }
  const o = normalize(body, req.headers);
  const phone = normalizePhone(o.phone);
  if (!phone || !o.address) return json({ error: "Order needs at least a phone and an address" }, 422);
  const { data, error } = await createAnonClient().rpc("ingest_order", {
    k: key, p_name: o.name, p_phone: phone, p_address: o.address, p_city: o.city,
    p_items: o.items as Item[], p_amount: o.amount, p_source: o.source, p_raw: JSON.stringify(body).slice(0, 4000),
  });
  if (error) return json({ error: error.message }, error.message.includes("Invalid store key") ? 401 : 400);
  return json({ ok: true, order: data, message: "Order received. ReturnZero will ask the buyer to confirm." });
}
