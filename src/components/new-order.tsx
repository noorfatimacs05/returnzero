"use client";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Sparkle, CircleNotch, Plus, Trash, WarningCircle, WhatsappLogo } from "@phosphor-icons/react";
import { toast } from "sonner";
import { parseMessage, createOrder } from "@/app/actions/orders";
import type { FormState } from "@/app/actions/auth";
import type { ParsedOrder } from "@/lib/parse";
import { btn, input, Field, Card } from "./ui";
import { cn, rs, type Item } from "@/lib/utils";

const SAMPLES = [
  `Hello, please send 2 black kurtas in medium and 1 maroon dupatta\nName: Ali Raza\nHouse 12, Street 4, G-11/2 isb\n0312 4567890\nTotal comes to 5,400, right? That's fine`,
  `hi i want the nike air shoes size 42\nsend to fatima noor near big masjid model town lhr\nno 0300-1234567\nrs 7999 cod`,
  `Hi! I'd like to place an order\n1x Skincare Glow Kit (Rs 3,200)\n1x Vitamin C Serum (Rs 1,450)\nName: Sana Javed\nFlat 7B, Block 4, Clifton, Karachi\nContact 0333 7654321`,
];

export function NewOrder() {
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<ParsedOrder | null>(null);
  const [parsing, startParse] = useTransition();
  const [state, action, saving] = useActionState<FormState, FormData>(createOrder, {});
  const [items, setItems] = useState<Item[]>([{ name: "", qty: 1, price: 0 }]);
  const [formKey, setFormKey] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const ta = taRef.current;
    if (ta) { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 360) + "px"; }
  }, [raw]);

  const runParse = (text = raw) => {
    if (text.trim().length < 10) { toast.error("Paste the full customer message first."); return; }
    startParse(async () => {
      const r = await parseMessage(text);
      if (r.error || !r.data) { toast.error(r.error || "Couldn't read that message."); return; }
      setParsed(r.data);
      setItems(r.data.items.length ? r.data.items : [{ name: "", qty: 1, price: 0 }]);
      setFormKey((k) => k + 1);
      toast.success(r.data.engine === "ai" ? "AI filled in the order. Check it and save." : "Order filled in. Check it and save.");
    });
  };

  const f = state.fields;
  const val = (k: keyof ParsedOrder & string, fallback = "") => (f?.[k] ?? (parsed ? String(parsed[k] ?? "") : fallback));
  const itemsTotal = items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Card className="h-fit p-5">
        <div className="mb-3 flex items-center gap-2">
          <WhatsappLogo size={20} className="text-ok" weight="fill" />
          <h2 className="font-medium">Customer message</h2>
        </div>
        <textarea
          ref={taRef}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runParse(); } }}
          placeholder={"Paste the whole chat message here, e.g.\n\n2 black kurtas medium, Ali Raza, House 12 Street 4 G-11/2 isb, 0312 4567890"}
          className={cn(input, "h-auto min-h-[180px] resize-none py-3 leading-relaxed")}
          aria-label="Customer message"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => runParse()} disabled={parsing} className={btn.accent}>
            {parsing ? <CircleNotch size={16} className="animate-spin" /> : <Sparkle size={16} weight="fill" />}
            {parsing ? "Reading message…" : "Fill order with AI"}
          </button>
          <span className="text-xs text-faint">Ctrl + Enter</span>
        </div>
        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-2 text-xs text-faint">No message handy? Try a real-looking one:</p>
          <div className="flex flex-wrap gap-2">
            {SAMPLES.map((s, i) => (
              <button key={i} type="button" onClick={() => { setRaw(s); runParse(s); }} className="press rounded-full border border-line px-3 h-8 text-xs text-muted hover:text-ink">
                {["Casual WhatsApp order", "Landmark-only address", "Itemised skincare order"][i]}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <form ref={formRef} key={formKey} action={action} noValidate className="space-y-4"
          onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); formRef.current?.requestSubmit(); } }}>
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Order details</h2>
            {parsed && <span className="text-xs text-faint">{parsed.engine === "ai" ? "Filled by AI" : "Filled by rules"} · check before saving</span>}
          </div>
          {parsed && parsed.address_issues.length > 0 && (
            <div className="flex gap-2.5 rounded-xl bg-warn-soft px-3.5 py-3 text-sm text-warn">
              <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">The rider may not find this address</p>
                <ul className="mt-0.5 list-disc pl-4">{parsed.address_issues.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </div>
          )}
          <input type="hidden" name="source" value={parsed ? "whatsapp" : "manual"} />
          <input type="hidden" name="raw_message" value={parsed ? raw : ""} />
          <input type="hidden" name="items" value={JSON.stringify(items)} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Customer name"><input name="customer_name" defaultValue={val("customer_name")} className={input} placeholder="Ali Raza" /></Field>
            <Field label="Mobile number"><input name="phone" defaultValue={f?.phone ?? (parsed?.phone ? "0" + parsed.phone.slice(3) : "")} className={input} inputMode="tel" placeholder="0312 4567890" /></Field>
          </div>
          <Field label="Delivery address"><input name="address" defaultValue={val("address")} className={input} placeholder="House 12, Street 4, G-11/2" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City"><input name="city" defaultValue={val("city")} className={input} placeholder="Islamabad" /></Field>
            <Field label="Cash to collect (Rs)" hint={itemsTotal ? `Items add up to ${rs(itemsTotal)}` : undefined}>
              <input name="amount" defaultValue={f?.amount ?? (parsed?.amount ? String(parsed.amount) : "")} className={input + " tnum"} inputMode="numeric" placeholder="5400" />
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-medium">Items</p>
            <div className="space-y-2">
              {items.map((it, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,1fr)_64px_96px_36px] gap-2">
                  <input aria-label="Item name" value={it.name} onChange={(e) => setItems(items.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} className={input + " h-10"} placeholder="Black kurta (M)" />
                  <input aria-label="Quantity" value={it.qty} onChange={(e) => setItems(items.map((x, j) => j === i ? { ...x, qty: parseInt(e.target.value) || 1 } : x))} className={input + " h-10 tnum"} inputMode="numeric" />
                  <input aria-label="Unit price" value={it.price || ""} onChange={(e) => setItems(items.map((x, j) => j === i ? { ...x, price: parseInt(e.target.value.replace(/\D/g, "")) || 0 } : x))} className={input + " h-10 tnum"} inputMode="numeric" placeholder="Price" />
                  <button type="button" aria-label="Remove item" onClick={() => setItems(items.length > 1 ? items.filter((_, j) => j !== i) : [{ name: "", qty: 1, price: 0 }])} className="grid place-items-center rounded-xl text-faint hover:text-bad"><Trash size={16} /></button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setItems([...items, { name: "", qty: 1, price: 0 }])} className="mt-2 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Plus size={14} /> Add item</button>
          </div>
          {state.error && <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad">{state.error}</p>}
          <div className="flex items-center gap-3 pt-1">
            <button disabled={saving} className={btn.primary + " h-11 px-5"}>{saving && <CircleNotch size={16} className="animate-spin" />} Save and score order</button>
            <span className="text-xs text-faint">Ctrl + Enter</span>
          </div>
        </form>
      </Card>
    </div>
  );
}
