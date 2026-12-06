"use client";
import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CircleNotch, UserMinus } from "@phosphor-icons/react";
import { addStaff, removeStaff } from "@/app/actions/store";
import type { FormState } from "@/app/actions/auth";
import { btn, input, Card } from "./ui";
import { ConfirmDialog } from "./confirm-dialog";

export function AddStaff() {
  const [state, action, pending] = useActionState<FormState, FormData>(addStaff, {});
  return (
    <Card className="mt-3 p-5">
      <h2 className="font-medium">Add a team member</h2>
      <p className="mt-1 text-sm text-muted">They need a ReturnZero account first. Enter the email they signed up with.</p>
      <form action={action} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input name="email" type="email" defaultValue={state.fields?.email} placeholder="staff@store.pk" className={input} required />
        <button disabled={pending} className={btn.primary + " h-11 shrink-0"}>{pending && <CircleNotch size={16} className="animate-spin" />} Add as staff</button>
      </form>
      {state.error && <p role="alert" className="mt-2 text-sm text-bad">{state.error}</p>}
      {state.ok && <p className="mt-2 text-sm text-ok">{state.ok}</p>}
    </Card>
  );
}

export function RemoveStaff({ userId, name }: { userId: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <>
      <button disabled={pending} onClick={() => setOpen(true)} aria-label={`Remove ${name}`} className="press grid size-9 place-items-center rounded-xl border border-line text-muted hover:text-bad">
        {pending ? <CircleNotch size={16} className="animate-spin" /> : <UserMinus size={16} />}
      </button>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} title={`Remove ${name}?`} body="They lose access to this store's orders right away." confirmLabel="Remove"
        onConfirm={() => { setOpen(false); start(async () => { const r = await removeStaff(userId); if (r.error) toast.error(r.error); else { toast.success(`${name} removed`); router.refresh(); } }); }} />
    </>
  );
}
