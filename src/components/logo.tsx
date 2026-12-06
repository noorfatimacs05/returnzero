import { cn } from "@/lib/utils";

/**
 * ReturnZero mark: "Confirmed Parcel".
 * A taped parcel with a lime seal and a check: every parcel that leaves the shop is confirmed.
 */
export function LogoMark({ className, tile = true }: { className?: string; tile?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7 shrink-0", className)} aria-hidden>
      {tile && <rect width="32" height="32" rx="9" className="fill-brand-deep" />}
      {/* parcel body */}
      <path d="M15 5.6l9.6 5.4v10.8L15 27.2 5.4 21.8V11z" fill={tile ? "#ffffff" : "currentColor"} />
      {/* edges + tape */}
      <path d="M5.4 11l9.6 5.4 9.6-5.4M15 16.4v10.8M10.2 8.3l9.6 5.4" fill="none" stroke="var(--brand-deep)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      {/* confirmed seal */}
      <circle cx="23.4" cy="23" r="6" fill="var(--brand-glow)" stroke="var(--brand-deep)" strokeWidth="2" />
      <path d="M20.9 23.1l1.7 1.7 3.2-3.4" fill="none" stroke="var(--brand-deep)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight text-ink", className)}>
      <LogoMark />
      <span className="text-[17px] font-bold tracking-[-0.02em]">Return<span className="text-accent">Zero</span></span>
    </span>
  );
}
