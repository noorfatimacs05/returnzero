"use client";
import { useEffect, useState } from "react";
import { CircleNotch, CheckCircle, ShoppingBag, GearSix, X, PlugsConnected, Warning } from "@phosphor-icons/react";
import { btn, input, Field } from "./ui";
import { rs, cn } from "@/lib/utils";

const PRODUCTS = [
  { id: 1, title: "Embroidered lawn 3-piece", price: 6800, img: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&h=750&fit=crop" },
  { id: 2, title: "Black chikankari kurta", price: 3400, img: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=750&fit=crop" },
  { id: 3, title: "Maroon chiffon dupatta", price: 1850, img: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=750&fit=crop" },
];
const DELIVERY = 250;
const LS_KEY = "demo-shop-settings";
const HOOK_RE = /^https?:\/\/[^/\s]+\/api\/hooks\/[0-9a-f]{32}\/?$/i;
const field = cn(input, "!bg-white !text-black !border-black/15");

type Settings = { storeName: string; webhook: string };

/**
 * A stand-alone online shop, like a seller's own Shopify store. It knows nothing about
 * ReturnZero: the shop owner pastes an "order created" webhook URL in Settings, and every
 * checkout is sent there as a Shopify-format order.
 */
export function DemoShop() {
  const [settings, setSettings] = useState<Settings>({ storeName: "Hira's Closet", webhook: "" });
  const [open, setOpen] = useState(false);
  const [cart, setCart] = useState<Record<number, number>>({ 1: 1 });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const [orderNo, setOrderNo] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) || "null") as Settings | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved settings once, after hydration
      if (saved) setSettings(saved);
      else setOpen(true);
    } catch { setOpen(true); }
  }, []);

  const lines = PRODUCTS.filter((p) => cart[p.id]);
  const total = lines.reduce((s, p) => s + p.price * cart[p.id], 0) + DELIVERY;
  const connected = HOOK_RE.test(settings.webhook);

  async function checkout(fd: FormData) {
    setErr("");
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const address = String(fd.get("address") || "").trim();
    const city = String(fd.get("city") || "").trim();
    if (!name || !phone || !address) { setErr("Please fill in your name, mobile number and address."); return; }
    if (!connected) { setErr("This shop isn't sending orders anywhere yet. Open Settings and paste a webhook URL."); setOpen(true); return; }
    setState("sending");
    const [first, ...rest] = name.split(" ");
    try {
      const res = await fetch(settings.webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Shopify-Topic": "orders/create" },
        body: JSON.stringify({
          total_price: String(total), currency: "PKR", gateway: "Cash on Delivery (COD)", phone,
          shipping_address: { first_name: first, last_name: rest.join(" "), name, address1: address, city, phone, country: "Pakistan" },
          line_items: lines.map((p) => ({ title: p.title, quantity: cart[p.id], price: String(p.price) })),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { setErr(j.error || `The webhook answered with an error (${res.status}).`); setState("idle"); return; }
      const no = Number(localStorage.getItem("demo-shop-order-no") || "1000") + 1;
      localStorage.setItem("demo-shop-order-no", String(no));
      setOrderNo(String(no));
      setState("done");
    } catch {
      setErr("Couldn't reach the webhook URL. Check it in Settings.");
      setState("idle");
    }
  }

  function save(fd: FormData) {
    const next = { storeName: String(fd.get("storeName") || "").trim() || "My Shop", webhook: String(fd.get("webhook") || "").trim() };
    setSettings(next);
    localStorage.setItem(LS_KEY, JSON.stringify(next));
    if (HOOK_RE.test(next.webhook)) setOpen(false);
  }

  return (
    <div className="min-h-dvh bg-[#faf7f2] text-[#1d1a16]">
      <header className="border-b border-black/10 px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <p className="font-serif text-2xl italic">{settings.storeName}</p>
          <div className="flex items-center gap-4 text-sm">
            <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 rounded-full border border-black/15 px-3 py-1.5 text-black/70 hover:text-black">
              <GearSix size={16} /> Settings
              <span className={cn("size-2 rounded-full", connected ? "bg-emerald-500" : "bg-amber-500")} aria-label={connected ? "Webhook connected" : "No webhook"} />
            </button>
            <span className="flex items-center gap-2"><ShoppingBag size={18} /> {Object.values(cart).reduce((a, b) => a + b, 0)}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/50">New collection</p>
          <h1 className="mt-1 font-serif text-4xl italic">Eid edit</h1>
          <p className="mt-1 text-sm text-black/60">Tap a product to add it to your bag. Cash on delivery all over Pakistan.</p>
          <div className="mt-5 grid grid-cols-2 content-start items-start gap-4 sm:grid-cols-3">
            {PRODUCTS.map((p) => (
              <button key={p.id} onClick={() => setCart((c) => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }))} className="press group flex flex-col text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.img} alt={p.title} className="aspect-[4/5] w-full rounded-xl object-cover transition group-hover:opacity-90" />
                <p className="mt-2 text-sm">{p.title}</p>
                <p className="text-sm text-black/60">{rs(p.price)} {cart[p.id] ? <span className="text-black">· {cart[p.id]} in bag</span> : null}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="h-fit self-start rounded-2xl border border-black/10 bg-white p-5">
          {state === "done" ? (
            <div className="py-8 text-center">
              <CheckCircle size={44} weight="fill" className="mx-auto text-emerald-600" />
              <p className="mt-3 text-lg font-medium">Thank you! Order #{orderNo} placed</p>
              <p className="mt-1 text-sm text-black/60">You&apos;ll get a WhatsApp message to confirm your order before it ships.</p>
              <button onClick={() => { setState("idle"); setCart({ 1: 1 }); }} className="mt-4 text-sm underline">Place another order</button>
            </div>
          ) : (
            <form action={checkout} className="space-y-3">
              <p className="font-medium">Checkout · Cash on delivery</p>
              {lines.map((p) => (
                <div key={p.id} className="flex justify-between text-sm"><span>{cart[p.id]}× {p.title}</span><span>{rs(p.price * cart[p.id])}</span></div>
              ))}
              <div className="flex justify-between text-sm text-black/60"><span>Delivery</span><span>{rs(DELIVERY)}</span></div>
              <div className="flex justify-between border-t border-black/10 pt-2 font-medium"><span>Total</span><span>{rs(total)}</span></div>
              <Field label="Full name"><input name="name" className={field} placeholder="Ayesha Khan" /></Field>
              <Field label="Mobile"><input name="phone" className={field} placeholder="0300 1234567" inputMode="tel" /></Field>
              <Field label="Address"><input name="address" className={field} placeholder="House 4, Street 9, DHA Phase 2" /></Field>
              <Field label="City"><input name="city" className={field} placeholder="Islamabad" /></Field>
              {err && <p className="text-sm text-red-600">{err}</p>}
              <button disabled={state === "sending" || !lines.length} className={cn(btn.primary, "h-11 w-full !bg-[#1d1a16] !text-white")}>
                {state === "sending" && <CircleNotch size={16} className="animate-spin" />} Place order (COD)
              </button>
            </form>
          )}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={() => setOpen(false)}>
          <form action={save} onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-md flex-col gap-5 overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-semibold"><GearSix size={18} /> Shop settings</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close settings" className="grid size-8 place-items-center rounded-full hover:bg-black/5"><X size={16} /></button>
            </div>
            <Field label="Store name"><input name="storeName" defaultValue={settings.storeName} className={field} /></Field>
            <div className="rounded-xl border border-black/10 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold"><PlugsConnected size={16} /> Notifications → Webhooks</p>
              <dl className="mt-3 grid grid-cols-[90px_1fr] gap-y-1.5 text-sm">
                <dt className="text-black/50">Event</dt><dd>Order creation</dd>
                <dt className="text-black/50">Format</dt><dd>JSON</dd>
              </dl>
              <label className="mt-3 block">
                <span className="mb-1.5 block text-[13px] font-medium">Webhook URL</span>
                <input name="webhook" defaultValue={settings.webhook} placeholder="https://…/api/hooks/…" className={cn(field, "font-mono text-xs")} />
              </label>
              <p className="mt-2 text-xs text-black/50">Every new order is sent to this URL. Paste the order link from your order app (for example ReturnZero → Connect store).</p>
              {settings.webhook && !connected && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700"><Warning size={14} /> That doesn&apos;t look like a valid order link.</p>
              )}
              {connected && <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700"><CheckCircle size={14} weight="fill" /> Connected. New orders will be sent here.</p>}
            </div>
            <button className={cn(btn.primary, "h-11 w-full !bg-[#1d1a16] !text-white")}>Save</button>
          </form>
        </div>
      )}
    </div>
  );
}
