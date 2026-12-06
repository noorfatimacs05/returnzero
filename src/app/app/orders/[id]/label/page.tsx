import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { requireStore } from "@/lib/session";
import { getOrigin } from "@/lib/origin";
import { PrintButton } from "@/components/print-button";
import { LogoMark } from "@/components/logo";
import { prettyPhone, rs, itemsSummary, type Order } from "@/lib/utils";

export const metadata = { title: "Parcel label" };

export default async function Label({ params }: PageProps<"/app/orders/[id]/label">) {
  const { id } = await params;
  const ctx = await requireStore();
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as Order;
  const url = `${await getOrigin()}/d/${o.delivery_token}`;
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 300 });
  return (
    <div className="min-h-dvh bg-bg p-6 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-4 flex max-w-[420px] items-center justify-between">
        <a href={`/app/orders/${o.id}`} className="text-sm text-muted hover:text-ink">← Back to order</a>
        <PrintButton />
      </div>
      <div className="mx-auto max-w-[420px] rounded-2xl border-2 border-ink bg-white p-5 text-black print:rounded-none">
        <div className="flex items-center justify-between border-b-2 border-black pb-3">
          <div><p className="text-xs uppercase tracking-wide">From</p><p className="font-semibold">{ctx.store.name}</p></div>
          <p className="font-mono text-xl font-bold">{o.code}</p>
        </div>
        <div className="border-b-2 border-black py-3">
          <p className="text-xs uppercase tracking-wide">To</p>
          <p className="text-lg font-semibold">{o.customer_name}</p>
          <p>{o.address}</p>
          <p className="font-semibold">{o.city} · {prettyPhone(o.phone)}</p>
        </div>
        <div className="flex items-center gap-4 pt-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Rider scan code" className="size-32" />
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide">Collect cash</p>
            <p className="text-3xl font-bold">{rs(o.amount)}</p>
            <p className="mt-1 text-xs">Rider: scan to mark Delivered or Refused</p>
            <p className="mt-1 truncate text-xs">{itemsSummary(o.items)}</p>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 border-t border-black pt-2 text-[11px]"><LogoMark className="size-4" /> Confirmed by buyer via ReturnZero</p>
      </div>
    </div>
  );
}
