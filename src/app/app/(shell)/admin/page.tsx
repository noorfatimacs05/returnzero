import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCtx } from "@/lib/session";
import { Card, PageHeader } from "@/components/ui";
import { prettyPhone, timeAgo } from "@/lib/utils";

export const metadata = { title: "Platform admin" };

export default async function Admin() {
  const ctx = await getCtx();
  if (!ctx?.isAdmin) notFound();
  const supabase = await createClient();
  const [{ data: stats }, { data: risky }, { data: stores }] = await Promise.all([
    supabase.rpc("platform_stats"),
    supabase.rpc("risky_numbers"),
    supabase.from("stores").select("id, name, category, city, created_at").order("created_at", { ascending: false }),
  ]);
  const s = stats?.[0] ?? { stores: 0, sellers: 0, orders: 0, refused: 0, stopped: 0, risky_numbers: 0 };
  return (
    <div className="fade-in">
      <PageHeader title="Platform admin" sub="The shared risk network across every seller on ReturnZero." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {[["Stores", s.stores], ["Users", s.sellers], ["Orders", s.orders], ["Refused", s.refused], ["Stopped early", s.stopped], ["Flagged numbers", s.risky_numbers]].map(([l, v]) => (
          <Card key={String(l)} className="p-4"><p className="text-xs text-muted">{l}</p><p className="mt-1 text-2xl font-semibold tnum">{v}</p></Card>
        ))}
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <h2 className="px-5 pt-5 pb-3 font-medium">Numbers flagged by the network</h2>
          <ul className="divide-y divide-line border-t border-line">
            {(risky as { phone: string; refused: number; stores: number; last_seen: string }[] | null)?.map((r) => (
              <li key={r.phone} className="flex items-center gap-3 px-5 py-3 text-sm">
                <span className="flex-1 tnum">{prettyPhone(r.phone)}</span>
                <span className="text-bad">{r.refused} refused</span>
                <span className="w-24 text-right text-faint">{r.stores} seller{r.stores > 1 ? "s" : ""}</span>
                <span className="hidden w-24 text-right text-xs text-faint sm:inline">{timeAgo(r.last_seen)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="overflow-hidden">
          <h2 className="px-5 pt-5 pb-3 font-medium">Stores</h2>
          <ul className="divide-y divide-line border-t border-line">
            {stores?.map((st) => (
              <li key={st.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{st.name} <span className="text-faint">· {st.category} · {st.city}</span></span>
                <span className="text-xs text-faint">{timeAgo(st.created_at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
