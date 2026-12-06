import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { ArrowLeft, ShieldWarning, ShieldCheck, Printer } from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/server";
import { requireStore } from "@/lib/session";
import { getOrigin } from "@/lib/origin";
import { Card, RiskBar, RiskPill, StatusBadge, btn } from "@/components/ui";
import { OrderActions, ShareLink } from "@/components/order-actions";
import { fmtDate, prettyPhone, rs, timeLeft, SOURCE_LABEL, type Order } from "@/lib/utils";

export const metadata = { title: "Order" };

type Ev = { id: number; type: string; actor: string; note: string | null; created_at: string };

export default async function OrderPage({ params }: PageProps<"/app/orders/[id]">) {
  const { id } = await params;
  const ctx = await requireStore();
  const supabase = await createClient();
  const [{ data }, { data: events }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle(),
    supabase.from("order_events").select("id, type, actor, note, created_at").eq("order_id", id).order("created_at", { ascending: false }),
  ]);
  if (!data) notFound();
  const o = data as Order;
  const origin = await getOrigin();
  const confirmUrl = `${origin}/c/${o.confirm_token}`;
  const qr = await QRCode.toDataURL(confirmUrl, { margin: 1, width: 360, color: { dark: "#0b0d12", light: "#ffffff" } });
  const msg = `Hi ${o.customer_name.split(" ")[0]}! Your order ${o.code} from ${ctx.store.name} (${rs(o.amount)}, cash on delivery) is ready. Please confirm it before we ship: ${confirmUrl}`;
  const stopped = ["cancelled", "expired"].includes(o.status);

  return (
    <div className="fade-in">
      <Link href="/app/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft size={14} /> Orders</Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-[24px] font-semibold tracking-tight">{o.code}</h1>
            <StatusBadge status={o.status} />
          </div>
          <p className="mt-1 text-sm text-muted">{SOURCE_LABEL[o.source]} · {fmtDate(o.created_at)}{o.status === "pending" && o.expires_at ? ` · ${timeLeft(o.expires_at)} to confirm` : ""}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/app/orders/${o.id}/label`} className={btn.ghost}><Printer size={16} /> Parcel label</Link>
          <OrderActions id={o.id} status={o.status} isOwner={ctx.role === "owner"} />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-medium">
                {o.risk_level === "low" ? <ShieldCheck size={19} className="text-ok" weight="fill" /> : <ShieldWarning size={19} className={o.risk_level === "high" ? "text-bad" : "text-warn"} weight="fill" />}
                Risk check
              </h2>
              <RiskPill level={o.risk_level} score={o.risk_score} />
            </div>
            <RiskBar score={o.risk_score} level={o.risk_level} />
            <ul className="mt-4 space-y-2 text-sm">
              {o.risk_reasons.map((r) => (
                <li key={r} className="flex gap-2.5"><span className={`mt-2 size-1.5 shrink-0 rounded-full ${r.includes("good history") ? "bg-ok" : "bg-line-strong"}`} /><span className="text-ink">{r}</span></li>
              ))}
            </ul>
            <p className="mt-4 rounded-xl bg-sunken px-3.5 py-2.5 text-sm text-muted">
              {o.risk_level === "high" ? "Recommendation: don't ship until the buyer confirms. Consider asking for an advance payment." : o.risk_level === "medium" ? "Recommendation: ship only after the buyer confirms on the link." : "Recommendation: safe to ship once confirmed."}
            </p>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-medium">Customer and items</h2>
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div><dt className="text-faint">Name</dt><dd className="text-ink">{o.customer_name}</dd></div>
              <div><dt className="text-faint">Mobile</dt><dd className="text-ink tnum">{prettyPhone(o.phone)}</dd></div>
              <div className="sm:col-span-2"><dt className="text-faint">Address</dt><dd className="text-ink">{o.address}{o.city ? `, ${o.city}` : ""}</dd></div>
              {o.customer_note && <div className="sm:col-span-2"><dt className="text-faint">Buyer note</dt><dd className="text-ink">{o.customer_note}</dd></div>}
            </dl>
            <div className="mt-5 divide-y divide-line border-t border-line">
              {o.items.map((i, k) => (
                <div key={k} className="flex justify-between py-2.5 text-sm"><span>{i.qty}× {i.name}</span><span className="tnum text-muted">{i.price ? rs(i.price * i.qty) : ""}</span></div>
              ))}
              <div className="flex justify-between py-3 font-medium"><span>Cash to collect</span><span className="tnum">{rs(o.amount)}</span></div>
            </div>
            {o.raw_message && (
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer text-muted hover:text-ink">{["shopify", "woocommerce", "api"].includes(o.source) ? "Original order data from the store" : `Original ${o.source === "instagram" ? "Instagram" : o.source === "facebook" ? "Facebook" : "WhatsApp"} message`}</summary>
                <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-sunken p-3 font-sans text-muted">{o.raw_message}</pre>
              </details>
            )}
          </Card>
        </div>

        <div className="space-y-3">
          <Card className="p-5">
            <h2 className="font-medium">{o.status === "pending" ? "Ask the buyer to confirm" : "Confirmation link"}</h2>
            <p className="mt-1 text-sm text-muted">{o.status === "pending" ? "Send on WhatsApp, or let the buyer scan the code." : stopped ? "This order was stopped before shipping." : "The buyer has already answered."}</p>
            <div className="mt-4 flex justify-center rounded-2xl border border-line bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt={`QR code to confirm order ${o.code}`} className="size-48" />
            </div>
            <ShareLink id={o.id} url={confirmUrl} phone={o.phone} message={msg} />
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-medium">Timeline</h2>
            <ol className="relative space-y-4 border-l border-line pl-5">
              {(events as Ev[] | null)?.map((e) => (
                <li key={e.id} className="relative">
                  <span className={`absolute -left-[25px] top-1.5 size-2 rounded-full ${e.actor === "customer" ? "bg-accent" : e.actor === "rider" ? "bg-ok" : "bg-line-strong"}`} />
                  <p className="text-sm text-ink">{e.note || e.type}</p>
                  <p className="text-xs text-faint">{fmtDate(e.created_at)} · {e.actor}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
