"use client";
import { useEffect, useRef } from "react";
import { btn } from "./ui";

export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onClose }: { open: boolean; title: string; body: string; confirmLabel: string; onConfirm: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="m-auto w-[min(92vw,400px)] rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-ink/30 backdrop:backdrop-blur-sm">
      <div className="p-5">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="mt-1.5 text-sm text-muted">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className={btn.ghost}>Keep it</button>
          <button onClick={onConfirm} autoFocus className={btn.primary + " !bg-bad !text-white"}>{confirmLabel}</button>
        </div>
      </div>
    </dialog>
  );
}
