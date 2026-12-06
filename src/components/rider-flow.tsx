"use client";
import { useState, useTransition } from "react";
import { CheckCircle, Prohibit, CircleNotch } from "@phosphor-icons/react";
import { recordDelivery } from "@/app/actions/public";
import { Card, btn } from "./ui";
import { rs } from "@/lib/utils";

type O = { code: string; customer_name: string; city: string; amount: number; status: string; store_name: string };

export function RiderFlow({ token, order }: { token: string; order: O }) {
  const [status, setStatus] = useState(order.status);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const send = (outcome: "delivered" | "refused") => start(async () => {
    const r = await recordDelivery(token, outcome);
    if (r.error) setError(r.error); else if (r.status) setStatus(r.status);
  });
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold tracking-tight">{order.code}</h1>
      <Card className="p-5 text-sm">
        <p className="text-faint">{order.store_name}</p>
        <p className="mt-1 text-lg text-ink">{order.customer_name} · {order.city}</p>
        <p className="mt-3 text-faint">Collect</p>
        <p className="text-3xl font-semibold tnum">{rs(order.amount)}</p>
      </Card>
      {error && <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad">{error}</p>}
      {status === "delivered" || status === "refused" ? (
        <Card className="p-6 text-center">
          {status === "delivered" ? <CheckCircle size={48} weight="fill" className="mx-auto text-ok" /> : <Prohibit size={48} weight="fill" className="mx-auto text-bad" />}
          <p className="mt-3 font-medium">{status === "delivered" ? "Marked delivered. Seller notified." : "Marked refused. Seller notified, and the network learns."}</p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button disabled={pending} onClick={() => send("delivered")} className={btn.primary + " h-14 rounded-2xl"}>{pending ? <CircleNotch className="animate-spin" size={18} /> : <CheckCircle size={20} weight="fill" />} Delivered</button>
          <button disabled={pending} onClick={() => send("refused")} className={btn.danger + " h-14 rounded-2xl"}><Prohibit size={20} weight="fill" /> Refused</button>
        </div>
      )}
    </div>
  );
}
