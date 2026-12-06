"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCtx } from "@/lib/session";
import type { FormState } from "./auth";

export async function createStore(_: FormState, fd: FormData): Promise<FormState> {
  const ctx = await getCtx();
  if (!ctx) redirect("/login");
  const name = String(fd.get("name") || "").trim();
  const category = String(fd.get("category") || "").trim();
  const city = String(fd.get("city") || "").trim();
  const volume = String(fd.get("volume") || "");
  const fields = { name, category, city, volume };
  if (name.length < 2) return { error: "Give your store a name.", fields };
  const supabase = await createClient();
  const { error } = await supabase.from("stores").insert({ name, category: category || null, city: city || null, owner_id: ctx.userId });
  if (error) return { error: error.message, fields };
  redirect("/app");
}

export async function updateSettings(_: FormState, fd: FormData): Promise<FormState> {
  const ctx = await getCtx();
  if (!ctx?.store || ctx.role !== "owner") return { error: "Only the store owner can change settings." };
  const name = String(fd.get("name") || "").trim();
  const hours = parseInt(String(fd.get("confirm_window_hours") || "12"), 10);
  const cost = parseInt(String(fd.get("return_cost") || "350"), 10);
  if (name.length < 2) return { error: "Store name is too short." };
  if (!(hours >= 1 && hours <= 72)) return { error: "Confirmation window must be 1 to 72 hours." };
  if (!(cost >= 0 && cost <= 5000)) return { error: "Return cost must be between Rs 0 and Rs 5,000." };
  const supabase = await createClient();
  const { error } = await supabase.from("stores").update({ name, confirm_window_hours: hours, return_cost: cost }).eq("id", ctx.store.id);
  if (error) return { error: error.message };
  revalidatePath("/app", "layout");
  return { ok: "Settings saved." };
}

export async function rotateKey() {
  const ctx = await getCtx();
  if (!ctx?.store || ctx.role !== "owner") return { error: "Only the owner can do this." };
  const supabase = await createClient();
  const key = Array.from(crypto.getRandomValues(new Uint8Array(16))).map((b) => b.toString(16).padStart(2, "0")).join("");
  const { error } = await supabase.from("stores").update({ webhook_key: key }).eq("id", ctx.store.id);
  if (error) return { error: error.message };
  revalidatePath("/app/connect");
  return { ok: true };
}

export async function addStaff(_: FormState, fd: FormData): Promise<FormState> {
  const ctx = await getCtx();
  if (!ctx?.store || ctx.role !== "owner") return { error: "Only the store owner can add staff." };
  const email = String(fd.get("email") || "").trim();
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_staff_by_email", { s: ctx.store.id, e: email });
  if (error) return { error: error.message, fields: { email } };
  revalidatePath("/app/team");
  return { ok: `${email} can now manage orders.` };
}

export async function removeStaff(userId: string) {
  const ctx = await getCtx();
  if (!ctx?.store || ctx.role !== "owner") return { error: "Only the store owner can remove staff." };
  const supabase = await createClient();
  const { error } = await supabase.from("store_members").delete().eq("store_id", ctx.store.id).eq("user_id", userId).eq("role", "staff");
  if (error) return { error: error.message };
  revalidatePath("/app/team");
  return { ok: true };
}
