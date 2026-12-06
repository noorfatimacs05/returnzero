"use client";
import { useState, useTransition } from "react";
import { CheckCircle, XCircle, PencilSimple, CircleNotch, MapPin } from "@phosphor-icons/react";
import { respondToOrder } from "@/app/actions/public";
import { btn, input, Card } from "./ui";
import { rs, type Item } from "@/lib/utils";

type O = { code: string; customer_name: string; address: string; city: string; items: Item[]; amount: number; status: string; store_name: string };

export function ConfirmFlow({ token, order }: { token: string; order: O }) {
  const [status, setStatus] = useState(order.status);
  const [editing, setEditing] = useState(false);
  const [address, setAddress] = useState(order.address);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const send = (action: "confirm" | "cancel") => start(async () => {
    setError("");
    const r = await respondToOrder(token, action, action === "confirm" ? address : undefined, action === "cancel" ? reason : undefined);
    if (r.error) setError(r.error); else if (r.status) setStatus(r.status);
  });

  if (status === "confirmed" || status === "dispatched" || status === "delivered") {
    return (
      <Card className="p-8 text-center fade-in">
        <CheckCircle size={56} weight="fill" className="mx-auto text-ok" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Thank you! Your order is confirmed</h1>
        <p className="mt-2 text-sm text-muted">{order.store_name} will ship {order.code} now. Please keep {rs(order.amount)} ready for the rider.</p>
      </Card>
    );
  }
  if (status === "cancelled" || status === "refused") {
    return (
      <Card className="p-8 text-center fade-in">
        <XCircle size={56} weight="fill" className="mx-auto text-faint" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Order cancelled</h1>
        <p className="mt-2 text-sm text-muted">Nothing will be shipped. Thank you for letting {order.store_name} know.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="px-1">
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight">{order.customer_name.split(" ")[0]}, please confirm your order</h1>
        <p className="mt-1.5 text-sm text-muted">Cash on delivery. It takes one tap, and your order ships only after you confirm.</p>
      </div>
      <Card className="p-5">
        <div className="flex items-center justify-between text-sm"><span className="font-mono text-faint">{order.code}</span><span className="text-faint">Cash on delivery</span></div>
        <div className="mt-3 divide-y divide-line">
          {order.items.map((i, k) => <div key={k} className="flex justify-between py-2 text-sm"><span>{i.qty}× {i.name}</span>{i.price ? <span className="tnum text-muted">{rs(i.price * i.qty)}</span> : null}</div>)}
          <div className="flex justify-between pt-3 text-lg font-semibold"><span>Pay on delivery</span><span className="tnum">{rs(order.amount)}</span></div>
        </div>
      </Card>
      <Card className="p-5">
        <div className="flex items-start gap-3">
          <MapPin size={20} className="mt-0.5 shrink-0 text-muted" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-faint">Deliver to</p>
            {editing ? (
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3} className={input + " mt-1 h-auto py-2"} aria-label="Delivery address" autoFocus />
            ) : <p className="text-[15px] text-ink">{address}{order.city ? `, ${order.city}` : ""}</p>}
          </div>
          {!editing && <button onClick={() => setEditing(true)} className="press inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-muted hover:text-ink"><PencilSimple size={14} /> Edit</button>}
        </div>
      </Card>
      {error && <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad">{error}</p>}
      {cancelling ? (
        <Card className="p-5">
          <p className="mb-2 text-sm font-medium">Why are you cancelling? (optional)</p>
          <div className="mb-3 flex flex-wrap gap-2">
            {["Ordered by mistake", "Found it cheaper", "Delivery takes too long", "I didn't place this order"].map((r) => (
              <button key={r} onClick={() => setReason(r)} className={`press rounded-full border px-3 h-8 text-xs ${reason === r ? "border-ink text-ink" : "border-line text-muted"}`}>{r}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setCancelling(false)} className={btn.ghost + " flex-1"}>Back</button>
            <button disabled={pending} onClick={() => send("cancel")} className={btn.primary + " flex-1 !bg-bad !text-white"}>{pending && <CircleNotch className="animate-spin" size={16} />} Cancel order</button>
          </div>
        </Card>
      ) : (
        <div className="space-y-2 pt-1">
          <button disabled={pending} onClick={() => send("confirm")} className={btn.accent + " h-14 w-full rounded-2xl text-base"}>
            {pending ? <CircleNotch className="animate-spin" size={20} /> : <CheckCircle size={22} weight="fill" />} Yes, confirm my order
          </button>
          <button onClick={() => setCancelling(true)} className="w-full py-3 text-sm text-muted hover:text-ink">I don&apos;t want this order</button>
        </div>
      )}
    </div>
  );
}
