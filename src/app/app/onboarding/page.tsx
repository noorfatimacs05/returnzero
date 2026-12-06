import { redirect } from "next/navigation";
import { CheckCircle, ClipboardText, ShieldCheck, Truck } from "@phosphor-icons/react/dist/ssr";
import { getCtx } from "@/lib/session";
import { Logo } from "@/components/logo";
import { StoreForm } from "@/components/store-form";

export const metadata = { title: "Set up your store" };

const NEXT = [
  { icon: ClipboardText, t: "Paste your first order", b: "Copy any WhatsApp chat and AI fills in the details." },
  { icon: ShieldCheck, t: "See the risk score", b: "Know which buyers have refused parcels before." },
  { icon: CheckCircle, t: "Send a confirm link", b: "The buyer confirms with one tap. No phone calls." },
  { icon: Truck, t: "Ship only sure orders", b: "Print a label with a QR code for the rider." },
];

export default async function Onboarding() {
  const ctx = await getCtx();
  if (!ctx) redirect("/login");
  if (ctx.store) redirect("/app");
  const first = ctx.name.split(" ")[0];
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-h-dvh flex-col px-6 py-6 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[440px] fade-in">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex flex-1 gap-1.5" aria-hidden>
                <span className="h-1.5 flex-1 rounded-full bg-accent" />
                <span className="h-1.5 flex-1 rounded-full bg-accent" />
              </div>
              <p className="text-xs font-semibold text-accent">Step 2 of 2</p>
            </div>
            <h1 className="text-[30px] font-bold leading-tight tracking-[-0.03em]">Welcome, {first}!</h1>
            <p className="mt-2 text-[15px] text-muted">Tell us a little about your store. It takes 20 seconds and you can change it later.</p>
            <div className="mt-7 rounded-[20px] border border-line bg-surface p-6 shadow-[0_18px_40px_-24px_rgba(6,48,42,.25)]">
              <StoreForm />
            </div>
          </div>
        </div>
      </div>

      <aside className="brand-band relative hidden overflow-hidden lg:block">
        <div aria-hidden className="pointer-events-none absolute -right-24 top-10 size-[420px] rounded-full bg-brand-glow opacity-[.12] blur-[110px]" />
        <div className="relative flex h-full flex-col justify-center p-12 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-glow">What happens next</p>
          <p className="mt-4 max-w-md text-[36px] font-bold leading-[1.1] tracking-[-0.03em]">Your first confirmed order is two minutes away.</p>
          <ol className="mt-10 max-w-md space-y-3">
            {NEXT.map((s, i) => (
              <li key={s.t} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[.06] p-4 backdrop-blur">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-glow"><s.icon size={20} weight="duotone" /></span>
                <div>
                  <p className="font-semibold"><span className="mr-1.5 text-white/40">{i + 1}.</span>{s.t}</p>
                  <p className="mt-0.5 text-sm text-white/60">{s.b}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
