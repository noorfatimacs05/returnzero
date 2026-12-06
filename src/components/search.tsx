"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { searchOrders } from "@/app/actions/public";
import { cn, prettyPhone, rs } from "@/lib/utils";

type Hit = { id: string; code: string; customer_name: string; phone: string; amount: number; status: string };

export function SearchButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  return (
    <>
      <button onClick={() => setOpen(true)} className="press flex h-9 w-full items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm text-faint hover:border-line-strong">
        <MagnifyingGlass size={16} />
        <span className="flex-1 text-left">Search orders</span>
        <kbd className="hidden rounded-md border border-line px-1.5 font-mono text-[11px] sm:inline">Ctrl K</kbd>
      </button>
      {open && <Palette onClose={() => setOpen(false)} />}
    </>
  );
}

function Palette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [i, setI] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      const data = await searchOrders(q);
      setHits(data as Hit[]);
      setI(0);
      setLoading(false);
    }, 150);
    return () => clearTimeout(t);
  }, [q]);
  const go = (h: Hit) => { onClose(); router.push(`/app/orders/${h.id}`); };
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/30 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-label="Search orders" className="fade-in w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-surface" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-line px-4">
          <MagnifyingGlass size={18} className="text-faint" />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order code, name, phone or city"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(x + 1, hits.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(x - 1, 0)); }
              if (e.key === "Enter" && hits[i]) go(hits[i]);
            }}
            className="h-13 flex-1 bg-transparent text-[15px] outline-none placeholder:text-faint" />
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-1.5">
          {loading && !hits.length && <li className="px-3 py-6 text-center text-sm text-faint">Searching…</li>}
          {!loading && !hits.length && <li className="px-3 py-6 text-center text-sm text-faint">No orders match “{q}”.</li>}
          {hits.map((h, idx) => (
            <li key={h.id}>
              <button onMouseEnter={() => setI(idx)} onClick={() => go(h)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", idx === i && "bg-sunken")}>
                <span className="font-mono text-xs text-faint">{h.code}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{h.customer_name} <span className="text-faint">· {prettyPhone(h.phone)}</span></span>
                <span className="text-sm tnum text-muted">{rs(h.amount)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
