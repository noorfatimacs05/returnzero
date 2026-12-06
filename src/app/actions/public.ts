"use server";
import { createAnonClient, createClient } from "@/lib/supabase/server";
import { getCtx } from "@/lib/session";
import { normalizePhone } from "@/lib/utils";

const UUID = /^[0-9a-f-]{36}$/i;

/** Customer answers the confirmation link (no login; the secret token is the key). */
export async function respondToOrder(token: string, action: "confirm" | "cancel", newAddress?: string, note?: string) {
  if (!UUID.test(token)) return { error: "Invalid link." };
  const { data, error } = await createAnonClient().rpc("respond_to_order", { t: token, action, new_address: newAddress ?? null, note: note ?? null });
  return error ? { error: error.message } : { status: String(data) };
}

/** Rider scans the parcel label QR. */
export async function recordDelivery(token: string, outcome: "delivered" | "refused") {
  if (!UUID.test(token)) return { error: "Invalid code." };
  const { data, error } = await createAnonClient().rpc("record_delivery", { t: token, outcome });
  return error ? { error: error.message } : { status: String(data) };
}

export async function searchOrders(term: string) {
  const ctx = await getCtx();
  if (!ctx?.store) return [];
  const supabase = await createClient();
  let q = supabase.from("orders").select("id, code, customer_name, phone, amount, status").eq("store_id", ctx.store.id).order("created_at", { ascending: false }).limit(8);
  const t = term.trim().replace(/[,()%*]/g, "");
  if (t) {
    const ph = normalizePhone(t).replace(/[^\d]/g, "");
    q = q.or(`code.ilike.%${t}%,customer_name.ilike.%${t}%,city.ilike.%${t}%${ph.length >= 4 ? `,phone.ilike.%${ph}%` : ""}`);
  }
  const { data } = await q;
  return data || [];
}

/** Lightweight "realtime": returns events newer than `since` for the user's store. */
export async function pollEvents(since: string) {
  const ctx = await getCtx();
  if (!ctx?.store) return { events: [], now: since };
  const supabase = await createClient();
  const { data } = await supabase
    .from("order_events")
    .select("id, type, actor, note, created_at, orders(code)")
    .eq("store_id", ctx.store.id)
    .gt("created_at", since)
    .order("created_at", { ascending: true })
    .limit(20);
  const events = (data || []) as unknown as { id: number; type: string; actor: string; note: string | null; created_at: string; orders: { code: string } | null }[];
  return { events, now: events.length ? events[events.length - 1].created_at : since };
}
