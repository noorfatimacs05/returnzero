"use client";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { CircleNotch } from "@phosphor-icons/react";
import { updateSettings } from "@/app/actions/store";
import type { FormState } from "@/app/actions/auth";
import { btn, input, Field, Card } from "./ui";
import type { Store } from "@/lib/utils";

export function SettingsForm({ store, canEdit }: { store: Store; canEdit: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateSettings, {});
  useEffect(() => { if (state.ok) toast.success(state.ok); }, [state]);
  return (
    <Card className="max-w-2xl p-5">
      <form action={action} className="space-y-5">
        <fieldset disabled={!canEdit} className="space-y-5 disabled:opacity-60">
          <Field label="Store name"><input name="name" defaultValue={store.name} className={input} /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Confirmation window (hours)" hint="Unconfirmed orders are held automatically after this.">
              <input name="confirm_window_hours" type="number" min={1} max={72} defaultValue={store.confirm_window_hours} className={input + " tnum"} />
            </Field>
            <Field label="Cost of one returned parcel (Rs)" hint="Courier both ways + packing. Used for your savings.">
              <input name="return_cost" type="number" min={0} max={5000} defaultValue={store.return_cost} className={input + " tnum"} />
            </Field>
          </div>
        </fieldset>
        {state.error && <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad">{state.error}</p>}
        {canEdit ? <button disabled={pending} className={btn.primary}>{pending && <CircleNotch size={16} className="animate-spin" />} Save settings</button>
          : <p className="text-sm text-faint">Only the store owner can change these.</p>}
      </form>
    </Card>
  );
}
