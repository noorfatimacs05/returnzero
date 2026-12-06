import Link from "next/link";
import { Package, Plus } from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/server";
import { requireStore } from "@/lib/session";
import { Card, PageHeader, RiskPill, StatusBadge, btn, Empty } from "@/components/ui";
import { cn, rs, timeAgo, prettyPhone, itemsSummary, SOURCE_LABEL, type Order } from "@/lib/utils";

export const metadata = { title: "Orders" };

const TABS = [
  { k: "all", label: "All" },
  { k: "pending", label: "Awaiting reply" },
  { k: "confirmed", label: "Confirmed" },
  { k: "dispatched", label: "Out for delivery" },
  { k: "stopped", label: "Stopped" },
  { k: "done", label: "Delivered / refused" },
];

export default async function Orders({ searchParams }: PageProps<"/app/orders">) {
  const ctx = await requireStore();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "all";
  const risk = typeof sp.risk === "string" ? sp.risk : "";
  const supabase = await createClient();
  await supabase.rpc("expire_stale_orders");
  let q = supabase.from("orders").select("*").eq("store_id", ctx.store.id).order("created_at", { ascending: false }).limit(200);
  if (status === "stopped") q = q.in("status", ["cancelled", "expired"]);
  else if (status === "done") q = q.in("status", ["delivered", "refused"]);
  else if (status !== "all") q = q.eq("status", status);
  if (risk) q = q.eq("risk_level", risk);
  const { data } = await q;
  const orders = (data || []) as Order[];
  const href = (s: string, r = risk) => `/app/orders?${new URLSearchParams({ ...(s !== "all" ? { status: s } : {}), ...(r ? { risk: r } : {}) })}`;

  return (
    <div className="fade-in">
      <PageHeader title="Orders" sub="Every order gets a risk score and a confirmation link the moment it arrives.">
        <Link href="/app/orders/new" className={btn.primary}><Plus size={16} /> New order</Link>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1">
          {TABS.map((t) => (
            <Link key={t.k} href={href(t.k)} className={cn("press whitespace-nowrap rounded-full px-3.5 h-8 inline-flex items-center text-sm border", status === t.k ? "bg-ink text-bg border-ink" : "border-line bg-surface text-muted hover:text-ink")}>{t.label}</Link>
          ))}
        </div>
        <div className="ml-auto flex gap-1">
          {["", "high", "medium", "low"].map((r) => (
            <Link key={r || "any"} href={href(status, r)} className={cn("press rounded-full px-3 h-8 inline-flex items-center text-xs border", risk === r ? "border-ink text-ink" : "border-line text-muted hover:text-ink")}>{r ? r[0].toUpperCase() + r.slice(1) + " risk" : "Any risk"}</Link>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        {orders.length === 0 ? (
          <Empty icon={<Package size={20} />} title="No orders here" body={status === "all" && !risk ? "Paste your first WhatsApp order and ReturnZero will build it for you." : "Nothing matches this filter right now."}>
            <Link href="/app/orders/new" className={btn.ghost}>Add an order</Link>
          </Empty>
        ) : (
          <>
            <table className="hidden w-full text-sm md:table">
              <thead className="border-b border-line text-left text-xs text-faint">
                <tr>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Risk</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Cash to collect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id} className="group relative hover:bg-sunken/60">
                    <td className="px-5 py-3">
                      <Link href={`/app/orders/${o.id}`} className="font-mono text-xs text-ink after:absolute after:inset-0">{o.code}</Link>
                      <p className="text-xs text-faint">{timeAgo(o.created_at)} · {SOURCE_LABEL[o.source]}</p>
                    </td>
                    <td className="max-w-[280px] px-3 py-3">
                      <p className="truncate text-ink">{o.customer_name} <span className="text-faint">· {o.city}</span></p>
                      <p className="truncate text-xs text-faint">{prettyPhone(o.phone)} · {itemsSummary(o.items)}</p>
                    </td>
                    <td className="px-3 py-3"><RiskPill level={o.risk_level} score={o.risk_score} /></td>
                    <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-5 py-3 text-right tnum">{rs(o.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-line md:hidden">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/app/orders/${o.id}`} className="block px-4 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-faint">{o.code}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <p className="mt-1 truncate text-[15px] text-ink">{o.customer_name} <span className="text-faint">· {o.city}</span></p>
                    <div className="mt-2 flex items-center justify-between">
                      <RiskPill level={o.risk_level} score={o.risk_score} />
                      <span className="tnum text-sm">{rs(o.amount)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}
