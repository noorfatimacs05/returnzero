"use client";
import { useEffect, useState } from "react";
import { Sparkle, CheckCircle, WhatsappLogo, ShieldCheck, Truck } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const MSG = "Hi, please send 2 black kurtas in medium. Ali Raza, house 12 street 4 G-11/2 isb, 0312 4567890";
const STEPS = ["typing", "parsing", "order", "scored", "sent", "confirmed"] as const;

/** Looping product story: WhatsApp message → AI order → risk score → buyer confirms. */
export function HeroDemo() {
  const [step, setStep] = useState(0);
  const [chars, setChars] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { const r = setTimeout(() => { setChars(MSG.length); setStep(5); }, 0); return () => clearTimeout(r); }
    let t: ReturnType<typeof setTimeout>;
    if (step === 0) {
      if (chars < MSG.length) t = setTimeout(() => setChars((c) => c + 2), 22);
      else t = setTimeout(() => setStep(1), 500);
    } else {
      const wait = [0, 1100, 900, 1300, 1300, 3200][step];
      t = setTimeout(() => {
        if (step === 5) { setStep(0); setChars(0); } else setStep(step + 1);
      }, wait);
    }
    return () => clearTimeout(t);
  }, [step, chars]);
  const s = STEPS[step];
  const at = (k: (typeof STEPS)[number]) => STEPS.indexOf(k) <= step;

  return (
    <div className="relative mx-auto w-full max-w-[920px] text-left">
      <div className="rounded-[24px] border border-line bg-surface/80 p-2.5 shadow-[0_30px_80px_-30px_rgba(6,48,42,.35)] backdrop-blur-xl">
        <div className="grid gap-2.5 rounded-[20px] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* Chat side */}
          <div className="rounded-[18px] bg-[#ecf1ec] p-4 dark:bg-[#0e1a14]">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-[#25d366] text-white"><WhatsappLogo size={17} weight="fill" /></span>
              <div className="leading-tight"><p className="text-sm font-medium text-[#0b1f14] dark:text-white">Ali Raza</p><p className="text-[11px] text-[#0b1f14]/50 dark:text-white/50">{s === "typing" ? "typing…" : "online"}</p></div>
            </div>
            <div className="min-h-[68px] max-w-[92%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#0b1f14] dark:bg-[#1c2b23] dark:text-white/90">
              {MSG.slice(0, chars)}{s === "typing" && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-[#0b1f14]/60" />}
            </div>
            <div className={cn("mt-3 ml-auto w-fit max-w-[88%] rounded-2xl rounded-tr-md bg-[#d9fdd3] px-3.5 py-2.5 text-[13px] text-[#0b1f14] transition-all duration-500 dark:bg-[#1d4a35] dark:text-white/90", at("sent") ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2")}>
              Please confirm order RZ-1046 (Rs 5,400 COD): <span className="text-accent underline">returnzero.app/c/…</span>
            </div>
          </div>

          {/* Order side */}
          <div className="rounded-[18px] border border-line bg-surface p-4">
            <div className="mb-3 flex h-6 items-center gap-2 text-xs">
              <Sparkle size={14} weight="fill" className={cn("text-accent", s === "parsing" && "animate-spin")} />
              <span className="text-muted">{s === "typing" ? "Waiting for a message" : s === "parsing" ? "AI is reading the message…" : "Order built by AI in 1.8s"}</span>
            </div>
            <div className="space-y-2">
              {[["Customer", "Ali Raza"], ["Mobile", "0312 4567890"], ["Address", "House 12, Street 4, G-11/2"], ["City", "Islamabad"], ["Items", "2× Black kurta (M)"], ["Cash to collect", "Rs 5,400"]].map(([k, v], i) => (
                <div key={k} className="flex items-center justify-between gap-3 border-b border-line pb-2 text-[13px] last:border-0">
                  <span className="text-faint">{k}</span>
                  <span className={cn("truncate text-right font-medium text-ink transition-all duration-500", at("order") ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2")} style={{ transitionDelay: at("order") ? `${i * 70}ms` : "0ms" }}>{v}</span>
                </div>
              ))}
            </div>
            <div className={cn("mt-3 flex items-center justify-between rounded-xl bg-ok-soft px-3 py-2.5 text-[13px] text-ok transition-all duration-500", at("scored") ? "opacity-100" : "opacity-0")}>
              <span className="flex items-center gap-1.5"><ShieldCheck size={16} weight="fill" /> Accepted 2 parcels before</span>
              <span className="font-medium tnum">Low risk · 8</span>
            </div>
            <div className={cn("mt-2 flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] transition-all duration-500",
              s === "confirmed" ? "bg-brand-deep text-white" : "bg-sunken text-muted")}>
              <span className="flex items-center gap-1.5">
                {s === "confirmed" ? <CheckCircle size={16} weight="fill" className="text-brand-glow" /> : <span className="size-2 animate-pulse rounded-full bg-[#f0b54a]" />}
                {s === "confirmed" ? "Buyer confirmed. Ready to ship" : at("sent") ? "Waiting for the buyer…" : "Not sent yet"}
              </span>
              {s === "confirmed" && <Truck size={16} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
