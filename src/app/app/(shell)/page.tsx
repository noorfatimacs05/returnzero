import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Warning, ClipboardText } from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/server";
import { getCtx } from "@/lib/session";
import { Card, PageHeader, RiskPill, btn, Empty } from "@/components/ui";
import { rs, timeAgo, timeLeft, prettyPhone, type Order } from "@/lib/utils";

export const metadata = { title: "Overview" };

type Ev = { id: number; order_id: string; type: string; actor: string; note: string | null; created_at: string; orders: { code: string; customer_name: string } | null };

export default async function Overview() {
  const ctx = await getCtx();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/app/admin");
  const store = ctx.store;
  const supabase = await createClient();
  await supabase.rpc("expire_stale_orders");
  const since = daysAgoIso(30);
  const [{ data: orders }, { data: events }] = await Promise.all([
    supabase.from("orders").select("*").eq("store_id", store.id).gte("created_at", since).order("created_at", { ascending: false }),
    supabase.from("order_events").select("id, order_id, type, actor, note, created_at, orders(code, customer_name)").eq("store_id", store.id).order("created_at", { ascending: false }).limit(8),
  ]);
  const list = (orders || []) as Order[];
  const count = (s: string[]) => list.filter((o) => s.includes(o.status)).length;
  const stopped = count(["cancelled", "expired"]);
  const delivered = count(["delivered"]);
  const refused = count(["refused"]);
  const confirmedish = count(["confirmed", "dispatched", "delivered", "refused"]);
  const awaiting = list.filter((o) => o.status === "pending");
  const saved = stopped * store.return_cost;
  const refusalRate = delivered + refused ? Math.round((refused / (delivered + refused)) * 100) : 0;
  const answered = confirmedish + count(["cancelled"]);
  const confirmRate = answered ? Math.round((confirmedish / answered) * 100) : 0;
  const attention = list.filter((o) => o.status === "pending" && o.risk_level !== "low").slice(0, 5);

  const days = lastDays(list, 14);
  const max = Math.max(1, ...days.map((d) => d.ok + d.stop + d.wait));
  const first = ctx.name.split(" ")[0];

  return (
    <div className="fade-in">
      <PageHeader title={`Welcome back, ${first}`} sub={`${store.name} · last 30 days`}>
        <Link href="/app/orders/new" className={btn.primary}><ClipboardText size={17} /> Paste an order</Link>
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="brand-band border-transparent p-5 text-white sm:col-span-2 lg:col-span-1">
          <p className="text-sm text-white/60">Saved from returns</p>
          <p className="mt-2 text-[40px] font-semibold leading-none tracking-tight tnum">{rs(saved)}</p>
          <p className="mt-3 text-sm text-white/60"><span className="text-brand-glow">{stopped} parcels</span> stopped before shipping, at {rs(store.return_cost)} each</p>
        </Card>
        <Stat label="Confirmation rate" value={`${confirmRate}%`} note={`${confirmedish} confirmed by buyers`} />
        <Stat label="Refusal rate" value={`${refusalRate}%`} note={`${refused} refused · ${delivered} delivered`} />
        <Stat label="Awaiting reply" value={String(awaiting.length)} note="Links sent, no answer yet" href="/app/orders?status=pending" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-medium">Orders, last 14 days</h2>
            <div className="flex gap-3 text-xs text-muted">
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-ink" />Going out</span>
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-line-strong" />Waiting</span>
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-bad" />Stopped / refused</span>
            </div>
          </div>
          <div className="flex h-44 items-end gap-1.5">
            {days.map((d) => (
              <div key={d.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={`${d.ok} going out, ${d.wait} waiting, ${d.stop} stopped`}>
                <div className="flex w-full flex-col-reverse overflow-hidden rounded-md" style={{ height: `${((d.ok + d.stop + d.wait) / max) * 100}%` }}>
                  <div className="bg-ink" style={{ flex: d.ok }} />
                  <div className="bg-line-strong" style={{ flex: d.wait }} />
                  <div className="bg-bad" style={{ flex: d.stop }} />
                </div>
                <span className="text-[10px] text-faint tnum">{d.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">Needs your eyes</h2>
            <Link href="/app/orders?risk=high" className="text-xs text-muted hover:text-ink">All risky</Link>
          </div>
          {attention.length ? (
            <ul className="divide-y divide-line">
              {attention.map((o) => (
                <li key={o.id}>
                  <Link href={`/app/orders/${o.id}`} className="flex items-center gap-3 py-2.5">
                    <Warning size={18} className={o.risk_level === "high" ? "text-bad" : "text-warn"} weight="fill" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-ink">{o.customer_name} <span className="text-faint">· {o.city || prettyPhone(o.phone)}</span></p>
                      <p className="truncate text-xs text-faint">{o.risk_reasons[0]}</p>
                    </div>
                    <RiskPill level={o.risk_level} score={o.risk_score} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={<Warning size={20} />} title="Nothing risky waiting" body="Medium and high-risk orders that still need a reply will show up here." />
          )}
        </Card>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h2 className="font-medium">Waiting for the buyer</h2>
            <Link href="/app/orders?status=pending" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">View all <ArrowRight size={12} /></Link>
          </div>
          {awaiting.length ? (
            <ul className="divide-y divide-line border-t border-line">
              {awaiting.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <Link href={`/app/orders/${o.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-sunken/60">
                    <span className="w-16 font-mono text-xs text-faint">{o.code}</span>
                    <span className="min-w-0 flex-1 truncate text-sm">{o.customer_name}</span>
                    <span className="hidden text-xs text-faint sm:inline">{timeLeft(o.expires_at)}</span>
                    <span className="w-24 text-right text-sm tnum">{rs(o.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={<ClipboardText size={20} />} title="No orders waiting" body="Paste a WhatsApp order or connect your store, and buyers get a link to confirm.">
              <Link href="/app/orders/new" className={btn.ghost}>Add an order</Link>
            </Empty>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 font-medium"><span className="live-dot size-2 rounded-full bg-ok" /> Live activity</h2>
          {events?.length ? (
            <ol className="space-y-3">
              {(events as unknown as Ev[]).map((e) => (
                <li key={e.id} className="flex gap-3 text-sm">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-line-strong" />
                  <div className="min-w-0">
                    <Link href={`/app/orders/${e.order_id}`} className="text-ink hover:underline">{e.orders?.code}</Link>{" "}
                    <span className="text-muted">{e.note}</span>
                    <p className="text-xs text-faint">{timeAgo(e.created_at)} · {e.actor}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : <p className="text-sm text-faint">Activity from buyers, riders and your team appears here in real time.</p>}
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, note, href }: { label: string; value: string; note: string; href?: string }) {
  const inner = (
    <Card className="h-full p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-[32px] font-semibold leading-none tracking-tight tnum">{value}</p>
      <p className="mt-3 text-xs text-faint">{note}</p>
    </Card>
  );
  return href ? <Link href={href} className="block press">{inner}</Link> : inner;
}


function daysAgoIso(n: number) {
  return new Date(Date.now() - n * 86400_000).toISOString();
}

function lastDays(list: Order[], n: number) {
  const now = Date.now();
  const day = (iso: string | number) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
  return Array.from({ length: n }, (_, i) => {
    const d = now - (n - 1 - i) * 86400_000;
    const key = day(d);
    const dayOrders = list.filter((o) => day(o.created_at) === key);
    return {
      key,
      label: new Date(d).toLocaleDateString("en-GB", { day: "numeric", timeZone: "Asia/Karachi" }),
      ok: dayOrders.filter((o) => ["confirmed", "dispatched", "delivered"].includes(o.status)).length,
      stop: dayOrders.filter((o) => ["cancelled", "expired", "refused"].includes(o.status)).length,
      wait: dayOrders.filter((o) => o.status === "pending").length,
    };
  });
}
