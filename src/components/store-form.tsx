"use client";
import { useActionState } from "react";
import { CircleNotch, TShirt, Sneaker, Sparkle, DeviceMobile, HouseLine, ForkKnife, Package, type Icon } from "@phosphor-icons/react";
import { createStore } from "@/app/actions/store";
import type { FormState } from "@/app/actions/auth";
import { btn, input, Field, cn } from "./ui-client";

const CATS: [string, Icon][] = [
  ["Clothing", TShirt], ["Shoes", Sneaker], ["Beauty", Sparkle], ["Electronics", DeviceMobile],
  ["Home", HouseLine], ["Food", ForkKnife], ["Other", Package],
];

export function StoreForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createStore, {});
  return (
    <form action={action} noValidate className="space-y-4">
      <Field label="Store name"><input name="name" className={input} defaultValue={state.fields?.name} placeholder="Hira's Closet" required /></Field>
      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium">What you sell</legend>
        <div className="flex flex-wrap gap-2">
          {CATS.map(([c, I]) => (
            <label key={c} className="cursor-pointer">
              <input type="radio" name="category" value={c} defaultChecked={state.fields?.category === c} className="peer sr-only" />
              <span className={cn("press inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-bg px-3.5 text-sm font-medium text-muted hover:border-line-strong peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent")}><I size={17} weight="duotone" aria-hidden />{c}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="City you ship from"><input name="city" className={input} defaultValue={state.fields?.city} placeholder="Islamabad" /></Field>
      {state.error && <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad">{state.error}</p>}
      <button disabled={pending} className={btn.accent + " h-12 w-full text-[15px]"}>{pending && <CircleNotch size={16} className="animate-spin" />} Open my dashboard</button>
      <p className="text-center text-xs text-faint">Free for your first 50 orders a month. No card needed.</p>
    </form>
  );
}
