import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-h-dvh flex-col px-6 py-6 sm:px-10">
        <Link href="/" className="w-fit"><Logo /></Link>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[380px] fade-in">{children}</div>
        </div>
      </div>
      <aside className="brand-band relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-glow">ReturnZero for COD sellers</p>
            <p className="mt-4 max-w-md text-[40px] font-bold leading-[1.1] tracking-[-0.03em]">Ship only the parcels that will be paid for.</p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/65">Every order is checked and confirmed by the buyer before it leaves your shop.</p>
          </div>
          <div className="space-y-3">
            {[
              { c: "RZ-1048", n: "Ayesha Khan · Lahore", s: "Confirmed", t: "#7ce0c3" },
              { c: "RZ-1047", n: "Unknown · Karachi", s: "Refused 3× on network", t: "#ff6a5f" },
              { c: "RZ-1046", n: "Bilal Ahmed · Islamabad", s: "Awaiting reply", t: "#f0b54a" },
            ].map((r) => (
              <div key={r.c} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[.06] px-4 py-3 backdrop-blur">
                <div>
                  <p className="font-mono text-xs text-white/50">{r.c}</p>
                  <p className="text-sm text-white/90">{r.n}</p>
                </div>
                <span className="text-xs font-medium" style={{ color: r.t }}>{r.s}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
