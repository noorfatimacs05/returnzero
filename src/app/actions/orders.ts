"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCtx } from "@/lib/session";
import { parseOrderText, type ParsedOrder } from "@/lib/parse";
import { normalizePhone, type Item } from "@/lib/utils";
import type { FormState } from "./auth";

export async function parseMessage(text: string): Promise<{ data?: ParsedOrder; error?: string }> {
  const ctx = await getCtx();
  if (!ctx?.store) return { error: "Sign in first." };
  if (text.trim().length < 10) return { error: "Paste the full customer message." };
  return { data: await parseOrderText(text) };
}

export async function createOrder(_: FormState, fd: FormData): Promise<FormState> {
  const ctx = await getCtx();
  if (!ctx?.store) return { error: "Sign in first." };
  const f = Object.fromEntries(["customer_name", "phone", "address", "city", "amount", "items", "raw_message", "source"].map((k) => [k, String(fd.get(k) || "")]));
  const phone = normalizePhone(f.phone);
  if (f.customer_name.trim().length < 2) return { error: "Customer name is required.", fields: f };
  if (!/^\+923\d{9}$/.test(phone)) return { error: "Enter a valid Pakistani mobile, like 0312 3456789.", fields: f };
  if (f.address.trim().length < 5) return { error: "Address is required.", fields: f };
  const amount = parseInt(f.amount.replace(/[^\d]/g, ""), 10);
  if (!(amount > 0)) return { error: "Enter the cash amount to collect.", fields: f };
  let items: Item[] = [];
  try { items = JSON.parse(f.items || "[]"); } catch { items = []; }
  items = items.filter((i) => i.name?.trim()).map((i) => ({ name: i.name.trim(), qty: Math.max(1, Number(i.qty) || 1), price: Number(i.price) || 0 }));
  const supabase = await createClient();
  const { data, error } = await supabase.from("orders").insert({
    store_id: ctx.store.id,
    customer_name: f.customer_name.trim(),
    phone,
    address: f.address.trim(),
    city: f.city.trim(),
    items,
    amount,
    source: f.source === "whatsapp" ? "whatsapp" : "manual",
    raw_message: f.raw_message || null,
    ai_parsed: f.source === "whatsapp",
    created_by: ctx.userId,
  }).select("id").single();
  if (error) return { error: error.message, fields: f };
  revalidatePath("/app");
  redirect(`/app/orders/${data.id}?new=1`);
}

const TRANSITIONS: Record<string, { from: string[]; to: string; note: string }> = {
  confirm: { from: ["pending", "expired"], to: "confirmed", note: "Confirmed by seller on a phone call" },
  dispatch: { from: ["confirmed"], to: "dispatched", note: "Handed to courier" },
  delivered: { from: ["dispatched", "confirmed"], to: "delivered", note: "Marked delivered" },
  refused: { from: ["dispatched", "confirmed"], to: "refused", note: "Marked refused at the door" },
  cancel: { from: ["pending", "confirmed", "expired"], to: "cancelled", note: "Cancelled by seller" },
  reopen: { from: ["cancelled", "expired"], to: "pending", note: "Re-opened for confirmation" },
};

export async function changeStatus(orderId: string, action: string) {
  const ctx = await getCtx();
  if (!ctx?.store) return { error: "Sign in first." };
  const t = TRANSITIONS[action];
  if (!t) return { error: "Unknown action." };
  const supabase = await createClient();
  const { data: o } = await supabase.from("orders").select("status, store_id").eq("id", orderId).maybeSingle();
  if (!o) return { error: "Order not found." };
  if (!t.from.includes(o.status)) return { error: `Can't do that while the order is ${o.status}.` };
  const patch: Record<string, unknown> = { status: t.to };
  if (action === "reopen") patch.expires_at = new Date(Date.now() + ctx.store.confirm_window_hours * 3600_000).toISOString();
  if (action === "confirm") patch.confirmed_at = new Date().toISOString();
  const { error } = await supabase.from("orders").update(patch).eq("id", orderId);
  if (error) return { error: error.message };
  await supabase.from("order_events").insert({ order_id: orderId, store_id: o.store_id, type: t.to, actor: "seller", note: t.note });
  revalidatePath("/app", "layout");
  return { ok: true, status: t.to };
}

export async function bulkDispatch(ids: string[]) {
  const ctx = await getCtx();
  if (!ctx?.store) return { error: "Sign in first." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("orders").update({ status: "dispatched" }).in("id", ids).eq("status", "confirmed").select("id, store_id");
  if (error) return { error: error.message };
  if (data?.length) await supabase.from("order_events").insert(data.map((o) => ({ order_id: o.id, store_id: o.store_id, type: "dispatched", actor: "seller", note: "Handed to courier" })));
  revalidatePath("/app", "layout");
  return { ok: true, count: data?.length ?? 0 };
}

export async function deleteOrder(orderId: string) {
  const ctx = await getCtx();
  if (!ctx?.store || ctx.role !== "owner") return { error: "Only the store owner can delete orders." };
  const supabase = await createClient();
  const { error, count } = await supabase.from("orders").delete({ count: "exact" }).eq("id", orderId);
  if (error) return { error: error.message };
  if (!count) return { error: "Not allowed." };
  revalidatePath("/app", "layout");
  return { ok: true };
}

export async function logContact(orderId: string) {
  const ctx = await getCtx();
  if (!ctx?.store) return;
  const supabase = await createClient();
  await supabase.from("order_events").insert({ order_id: orderId, store_id: ctx.store.id, type: "link_sent", actor: "seller", note: "Confirmation link sent on WhatsApp" });
  revalidatePath(`/app/orders/${orderId}`);
}
