"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, WhatsappLogo, CircleNotch, Check, Truck, X, ArrowCounterClockwise, Trash, CheckCircle, Prohibit } from "@phosphor-icons/react";
import { changeStatus, deleteOrder, logContact } from "@/app/actions/orders";
import { btn } from "./ui";
import { waNumber, type OrderStatus } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";

export function OrderActions({ id, status, isOwner }: { id: string; status: OrderStatus; isOwner: boolean }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [ask, setAsk] = useState<null | "cancel" | "delete" | "refused">(null);
  const router = useRouter();
  const run = (a: string) => {
    setBusy(a);
    start(async () => {
      const r = await changeStatus(id, a);
      setBusy(null);
      if (r.error) toast.error(r.error); else { toast.success("Order updated"); router.refresh(); }
    });
  };
  const b = (a: string, cls: string, icon: React.ReactNode, label: string) => (
    <button key={a} disabled={pending} onClick={() => (a === "cancel" || a === "refused" ? setAsk(a) : run(a))} className={cls}>
      {busy === a ? <CircleNotch size={16} className="animate-spin" /> : icon}{label}
    </button>
  );
  return (
    <>
      {status === "pending" && b("confirm", btn.ghost, <Check size={16} />, "Confirmed by phone")}
      {status === "confirmed" && b("dispatch", btn.primary, <Truck size={16} />, "Hand to courier")}
      {(status === "dispatched" || status === "confirmed") && b("delivered", btn.ghost, <CheckCircle size={16} />, "Delivered")}
      {(status === "dispatched" || status === "confirmed") && b("refused", btn.danger, <Prohibit size={16} />, "Refused")}
      {(status === "cancelled" || status === "expired") && b("reopen", btn.ghost, <ArrowCounterClockwise size={16} />, "Re-open")}
      {["pending", "confirmed", "expired"].includes(status) && b("cancel", btn.danger, <X size={16} />, "Cancel")}
      {isOwner && <button onClick={() => setAsk("delete")} aria-label="Delete order" className={btn.ghost + " px-3 text-muted hover:text-bad"}><Trash size={16} /></button>}
      <ConfirmDialog
        open={ask !== null}
        title={ask === "delete" ? "Delete this order?" : ask === "refused" ? "Mark as refused at the door?" : "Cancel this order?"}
        body={ask === "delete" ? "It disappears from your dashboard and reports. This can't be undone." : ask === "refused" ? "This number will carry a refusal on the ReturnZero network, which raises its risk for every seller." : "The order won't be shipped. You can re-open it later."}
        confirmLabel={ask === "delete" ? "Delete order" : ask === "refused" ? "Mark refused" : "Cancel order"}
        onClose={() => setAsk(null)}
        onConfirm={() => {
          const a = ask; setAsk(null);
          if (a === "delete") start(async () => { const r = await deleteOrder(id); if (r.error) toast.error(r.error); else { toast.success("Order deleted"); router.push("/app/orders"); } });
          else if (a) run(a);
        }}
      />
    </>
  );
}

export function ShareLink({ id, url, phone, message }: { id: string; url: string; phone: string; message: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-4 space-y-2">
      <a href={`https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" onClick={() => logContact(id)} className={btn.primary + " w-full"}>
        <WhatsappLogo size={18} weight="fill" /> Send on WhatsApp
      </a>
      <button onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); toast.success("Link copied"); setTimeout(() => setCopied(false), 1500); }} className={btn.ghost + " w-full"}>
        {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy link"}
      </button>
      <a href={url} target="_blank" rel="noreferrer" className="block truncate pt-1 text-center font-mono text-[11px] text-faint hover:text-ink">{url}</a>
    </div>
  );
}
