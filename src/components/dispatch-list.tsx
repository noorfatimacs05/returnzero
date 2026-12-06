"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Truck, CircleNotch, Printer } from "@phosphor-icons/react";
import { bulkDispatch } from "@/app/actions/orders";
import { btn, RiskPill } from "./ui";
import { rs, prettyPhone, itemsSummary, type Order } from "@/lib/utils";

export function DispatchList({ orders }: { orders: Order[] }) {
  const [sel, setSel] = useState<Set<string>>(new Set(orders.map((o) => o.id)));
  const [pending, start] = useTransition();
  const router = useRouter();
  const total = orders.filter((o) => sel.has(o.id)).reduce((s, o) => s + o.amount, 0);
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3.5">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-[var(--ink)]" checked={sel.size === orders.length} onChange={(e) => setSel(e.target.checked ? new Set(orders.map((o) => o.id)) : new Set())} />
          {sel.size} of {orders.length} selected · <span className="tnum">{rs(total)}</span> to collect
        </label>
        <button disabled={!sel.size || pending} className={btn.primary + " ml-auto"}
          onClick={() => start(async () => { const r = await bulkDispatch([...sel]); if (r.error) toast.error(r.error); else { toast.success(`${r.count} parcels handed to courier`); router.refresh(); } })}>
          {pending ? <CircleNotch size={16} className="animate-spin" /> : <Truck size={16} />} Hand {sel.size || ""} to courier
        </button>
      </div>
      <ul className="divide-y divide-line">
        {orders.map((o) => (
          <li key={o.id} className="flex items-center gap-3 px-5 py-3">
            <input type="checkbox" aria-label={`Select ${o.code}`} className="size-4 accent-[var(--ink)]" checked={sel.has(o.id)} onChange={() => toggle(o.id)} />
            <Link href={`/app/orders/${o.id}`} className="min-w-0 flex-1">
              <p className="truncate text-sm"><span className="font-mono text-xs text-faint">{o.code}</span> · {o.customer_name} <span className="text-faint">· {prettyPhone(o.phone)}</span></p>
              <p className="truncate text-xs text-faint">{o.address}, {o.city} · {itemsSummary(o.items)}</p>
            </Link>
            <RiskPill level={o.risk_level} score={o.risk_score} className="hidden sm:inline-flex" />
            <span className="w-24 text-right text-sm tnum">{rs(o.amount)}</span>
            <Link href={`/app/orders/${o.id}/label`} aria-label={`Print label for ${o.code}`} className="press grid size-9 place-items-center rounded-xl border border-line text-muted hover:text-ink"><Printer size={16} /></Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
