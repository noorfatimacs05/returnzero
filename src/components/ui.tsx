import { cn, STATUS, type OrderStatus, type RiskLevel } from "@/lib/utils";

const TONE = {
  neutral: "bg-sunken text-muted",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  accent: "bg-accent-soft text-accent",
} as const;

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", TONE[s.tone], className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}

export function RiskPill({ level, score, className }: { level: RiskLevel; score: number; className?: string }) {
  const tone = level === "high" ? TONE.bad : level === "medium" ? TONE.warn : TONE.ok;
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium tnum", tone, className)}>
      {level === "high" ? "High" : level === "medium" ? "Medium" : "Low"} risk · {score}
    </span>
  );
}

export function RiskBar({ score, level }: { score: number; level: RiskLevel }) {
  const color = level === "high" ? "bg-bad" : level === "medium" ? "bg-warn" : "bg-ok";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken" role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label="Risk score">
      <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.max(4, score)}%` }} />
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-2xl border border-line bg-surface", className)}>{children}</div>;
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold tracking-tight text-ink">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export const btn = {
  primary: "press inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 h-10 text-sm font-medium text-bg hover:opacity-90 disabled:opacity-50 disabled:pointer-events-none",
  accent: "press inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 h-10 text-sm font-medium text-accent-ink hover:opacity-90 disabled:opacity-50 disabled:pointer-events-none",
  ghost: "press inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 h-10 text-sm font-medium text-ink hover:border-line-strong disabled:opacity-50 disabled:pointer-events-none",
  danger: "press inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 h-10 text-sm font-medium text-bad hover:border-bad disabled:opacity-50 disabled:pointer-events-none",
};

export const input =
  "w-full rounded-xl border border-line bg-surface px-3.5 h-11 text-[15px] text-ink placeholder:text-faint outline-none transition focus:border-accent focus:ring-4 focus:ring-accent-soft";

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>
      {children}
      {error ? <span className="mt-1.5 block text-xs text-bad">{error}</span> : hint ? <span className="mt-1.5 block text-xs text-faint">{hint}</span> : null}
    </label>
  );
}

export function Empty({ icon, title, body, children }: { icon: React.ReactNode; title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-3 grid size-11 place-items-center rounded-2xl bg-sunken text-muted">{icon}</div>
      <p className="font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
