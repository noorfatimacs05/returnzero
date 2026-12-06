import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Store } from "./utils";

export type Ctx = {
  userId: string;
  email: string;
  name: string;
  avatar: string | null;
  isAdmin: boolean;
  store: Store | null;
  role: "owner" | "staff" | null;
};

export const getCtx = cache(async (): Promise<Ctx | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const [{ data: profile }, { data: membership }] = await Promise.all([
    supabase.from("profiles").select("full_name, avatar_url, is_admin").eq("id", user.id).maybeSingle(),
    supabase.from("store_members").select("role, stores(*)").eq("user_id", user.id).order("created_at").limit(1).maybeSingle(),
  ]);
  return {
    userId: user.id,
    email: user.email ?? "",
    name: profile?.full_name || user.email?.split("@")[0] || "",
    avatar: profile?.avatar_url ?? null,
    isAdmin: !!profile?.is_admin,
    store: (membership?.stores as unknown as Store) ?? null,
    role: (membership?.role as "owner" | "staff") ?? null,
  };
});

/** For pages that need a store. Sends users without one to onboarding. */
export async function requireStore() {
  const ctx = await getCtx();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect(ctx.isAdmin ? "/app/admin" : "/app/onboarding");
  return ctx as Ctx & { store: Store; role: "owner" | "staff" };
}
