"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Check, ArrowsClockwise } from "@phosphor-icons/react";
import { rotateKey } from "@/app/actions/store";
import { btn } from "./ui";
import { ConfirmDialog } from "./confirm-dialog";

export function CopyField({ value }: { value: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl border border-line bg-sunken p-1.5 pl-3.5">
      <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">{value}</code>
      <button onClick={async () => { await navigator.clipboard.writeText(value); setOk(true); toast.success("Copied"); setTimeout(() => setOk(false), 1500); }} className={btn.primary + " h-8 px-3"}>
        {ok ? <Check size={15} /> : <Copy size={15} />} {ok ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export function RotateKey() {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <>
      <button disabled={pending} onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowsClockwise size={14} /> Generate a new link</button>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} title="Replace your order link?" body="The old link stops working immediately. You'll need to paste the new one into Shopify or WooCommerce." confirmLabel="Replace link"
        onConfirm={() => { setOpen(false); start(async () => { const r = await rotateKey(); if (r.error) toast.error(r.error); else { toast.success("New link ready"); router.refresh(); } }); }} />
    </>
  );
}
