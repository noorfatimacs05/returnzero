import { Truck } from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/server";
import { requireStore } from "@/lib/session";
import { Card, PageHeader, Empty } from "@/components/ui";
import { DispatchList } from "@/components/dispatch-list";
import type { Order } from "@/lib/utils";

export const metadata = { title: "Dispatch" };

export default async function Dispatch() {
  const ctx = await requireStore();
  const supabase = await createClient();
  const [{ data: ready }, { data: held }] = await Promise.all([
    supabase.from("orders").select("*").eq("store_id", ctx.store.id).eq("status", "confirmed").order("confirmed_at", { ascending: true }),
    supabase.from("orders").select("id", { count: "exact", head: false }).eq("store_id", ctx.store.id).in("status", ["pending", "expired"]),
  ]);
  return (
    <div className="fade-in">
      <PageHeader title="Dispatch" sub={`Only buyer-confirmed orders appear here. ${held?.length ?? 0} unconfirmed orders are held back automatically.`} />
      <Card className="overflow-hidden">
        {ready?.length ? <DispatchList orders={ready as Order[]} /> : (
          <Empty icon={<Truck size={20} />} title="Nothing ready to ship" body="When a buyer taps Confirm on their link, the order lands here, ready for the courier." />
        )}
      </Card>
    </div>
  );
}
