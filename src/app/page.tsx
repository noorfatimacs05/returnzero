import Link from "next/link";
import {
  ArrowRight, ChatCircleDots, ShieldCheck, CheckCircle, Truck, WhatsappLogo, InstagramLogo, FacebookLogo,
  ShoppingBag, Storefront, Code, QrCode, UsersThree, Lightning, Network,
} from "@phosphor-icons/react/dist/ssr";
import { Logo, LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HeroDemo } from "@/components/landing/hero-demo";
import { Reveal, CountUp } from "@/components/landing/reveal";

const pill = "press inline-flex items-center justify-center gap-2 rounded-full h-12 px-6 text-[15px] font-semibold";
const h2 = "text-[32px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[44px]";

function SectionHead({ tag, title, sub, center }: { tag: string; title: React.ReactNode; sub?: string; center?: boolean }) {
  return (
    <Reveal className={`mb-12 ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-accent">
        <span className="size-1.5 rounded-full bg-accent" />{tag}
      </span>
      <h2 className={`${h2} mt-4`}>{title}</h2>
      {sub && <p className="mt-4 text-[17px] leading-relaxed text-muted">{sub}</p>}
    </Reveal>
  );
}

export default function Landing() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      {/* ---------------- Hero ---------------- */}
      <section className="brand-band relative isolate text-white">
        <div aria-hidden className="orb pointer-events-none absolute left-1/2 top-[30%] -z-10 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-brand-glow opacity-[.13] blur-[120px]" />
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 -z-10" />
        <header className="relative z-10 mx-auto flex max-w-6xl items-center gap-4 px-5 py-5">
          <Link href="/" className="flex items-center gap-2">
            <LogoMark className="[&_rect]:fill-white/10" />
            <span className="text-[17px] font-bold tracking-[-0.02em]">Return<span className="text-brand-glow">Zero</span></span>
          </Link>
          <nav className="ml-10 hidden gap-8 text-sm font-medium text-white/70 md:flex">
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle className="!border-white/15 !bg-white/10 !text-white" />
            <Link href="/login" className="hidden px-3 text-sm font-medium text-white/80 hover:text-white sm:inline">Log in</Link>
            <Link href="/signup" className="press inline-flex h-10 items-center rounded-full bg-brand-glow px-5 text-sm font-semibold text-brand-deep">Start free</Link>
          </div>
        </header>

        <div className="relative z-10 mx-auto max-w-6xl px-5 pb-20 pt-12 text-center sm:pt-16">
          <p className="rise mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1.5 text-[13px] text-white/80">
            <span className="live-dot size-1.5 rounded-full bg-brand-glow" /> For online sellers who ship cash on delivery
          </p>
          <h1 className="rise mx-auto max-w-3xl text-[42px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-[68px]" style={{ animationDelay: ".08s" }}>
            Ship only the parcels that <span className="text-brand-glow">get paid for.</span>
          </h1>
          <p className="rise mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-white/70" style={{ animationDelay: ".16s" }}>
            Turn chat messages into orders, spot risky buyers, and get a one-tap confirmation before anything leaves your shop.
          </p>
          <div className="rise mt-9 flex flex-wrap justify-center gap-3" style={{ animationDelay: ".24s" }}>
            <Link href="/signup" className={pill + " bg-brand-glow text-brand-deep hover:brightness-95"}>Start free <ArrowRight size={16} weight="bold" /></Link>
            <a href="#how" className={pill + " border border-white/20 bg-white/[.06] text-white hover:bg-white/10"}>See how it works</a>
          </div>
          <div className="rise mt-16" style={{ animationDelay: ".36s" }}><HeroDemo /></div>
        </div>
      </section>

      {/* ---------------- Works with ---------------- */}
      <section aria-label="Works with" className="border-b border-line bg-surface py-7">
        <p className="mb-5 text-center text-xs font-medium uppercase tracking-[0.14em] text-faint">Orders come in from wherever you sell</p>
        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div className="marquee flex w-max gap-14 pr-14">
            {[0, 1].map((k) => (
              <div key={k} className="flex gap-14" aria-hidden={k === 1}>
                {[[WhatsappLogo, "WhatsApp"], [InstagramLogo, "Instagram"], [FacebookLogo, "Facebook"], [ShoppingBag, "Shopify"], [Storefront, "WooCommerce"], [Code, "Any website (API)"], [QrCode, "Walk-in QR"]].map(([I, n]) => {
                  const Icon = I as typeof WhatsappLogo;
                  return <span key={n as string} className="flex items-center gap-2.5 whitespace-nowrap text-[15px] font-medium text-muted"><Icon size={22} weight="fill" className="text-ink/60" />{n as string}</span>;
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Problem ---------------- */}
      <section id="problem" className="mx-auto max-w-6xl px-5 py-24">
        <SectionHead tag="The problem" title="Every refused parcel costs you twice." sub="Most online orders in Pakistan are cash on delivery. When a buyer refuses at the door, the seller pays the courier both ways and the stock is stuck in transit." />
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { n: <><span className="text-faint">Rs </span><CountUp to={450} /></>, l: "lost on every returned parcel" },
            { n: <><CountUp to={10} /><span className="text-faint"> days</span></>, l: "of stock stuck in transit" },
            { n: <><CountUp to={3} /><span className="text-faint"> hrs</span></>, l: "a day spent calling buyers to confirm" },
          ].map((s, i) => (
            <Reveal key={i} delay={i * 100}>
              <div className="h-full rounded-[20px] border border-line bg-surface p-7">
                <p className="text-[48px] font-bold leading-none tracking-[-0.04em]">{s.n}</p>
                <p className="mt-3 text-[15px] text-muted">{s.l}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- How it works: stacked cards ---------------- */}
      <section id="how" className="mx-auto max-w-6xl px-5 pb-24">
        <SectionHead tag="How it works" title="Four steps. No phone calls." />
        <div className="space-y-6 pb-10">
          {STEPS.map((s, i) => {
            const t = TONES[s.tone];
            return (
              <div key={s.t} className="stack-card" style={{ "--i": i } as React.CSSProperties}>
                <div className={`stack-inner grid min-h-[380px] overflow-hidden rounded-[28px] border md:grid-cols-2 ${t.card}`}>
                  <div className="flex flex-col p-8 sm:p-10">
                    <div className="flex items-center gap-3">
                      <span className={`grid size-11 place-items-center rounded-xl ${t.chip}`}><s.icon size={22} weight="duotone" /></span>
                      <span className={`text-xs font-semibold uppercase tracking-[0.14em] ${t.label}`}>Step {i + 1} of 4</span>
                    </div>
                    <h3 className="mt-6 text-[26px] font-bold leading-tight tracking-[-0.02em]">{s.t}</h3>
                    <p className={`mt-2 max-w-md leading-relaxed ${t.muted}`}>{s.b}</p>
                    <ul className="mt-6 space-y-2.5">
                      {s.points.map((p) => (
                        <li key={p} className="flex items-start gap-2.5 text-[15px] font-medium">
                          <CheckCircle size={18} weight="fill" className={`mt-0.5 shrink-0 ${t.check}`} />{p}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex gap-1.5 pt-8" aria-hidden>
                      {STEPS.map((_, k) => <span key={k} className={`h-1 flex-1 rounded-full ${k <= i ? t.barOn : t.barOff}`} />)}
                    </div>
                  </div>
                  <div className="p-3 pt-0 md:pl-0 md:pt-3">
                    <div className={`dots relative flex h-full min-h-[260px] items-center justify-center rounded-[20px] p-8 ${t.panel}`}>{s.visual}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- Features bento ---------------- */}
      <section id="features" className="mx-auto max-w-6xl px-5 pb-24">
        <SectionHead tag="Features" title="Everything a COD seller needs, in one place." />
        <div className="grid gap-4 md:grid-cols-2">
          <Reveal>
            <div className="brand-band relative h-full overflow-hidden rounded-[24px] p-7 text-white">
              <p className="text-sm text-white/60">Saved from returns this month</p>
              <p className="mt-3 text-[52px] font-bold leading-none tracking-[-0.04em]"><span className="text-white/50">Rs </span><CountUp to={18620} /></p>
              <p className="mt-3 text-sm text-white/60">49 parcels stopped before they left the shop</p>
              <div className="mt-8 flex h-20 items-end gap-1.5">
                {[30, 45, 38, 60, 52, 70, 64, 82, 75, 90, 86, 100].map((h, i) => <span key={i} className="flex-1 rounded-t-md bg-brand-glow/70" style={{ height: `${h}%` }} />)}
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="h-full rounded-[24px] border border-line bg-surface p-7">
              <Network size={26} weight="duotone" className="text-accent" />
              <h3 className="mt-4 text-xl font-bold tracking-tight">A shared risk network</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">When a number refuses a parcel from one shop, every shop sees the warning next time. Customer details stay private.</p>
              <div className="mt-6 space-y-2">
                {[["0300 •••• 567", "Refused 3× · 2 sellers", "bad"], ["0312 •••• 890", "Accepted 2 parcels", "ok"]].map(([p, t, tone]) => (
                  <div key={p} className="flex items-center justify-between rounded-xl bg-sunken px-3.5 py-2.5 text-sm">
                    <span className="tnum font-medium">{p}</span><span className={tone === "bad" ? "text-bad" : "text-ok"}>{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { i: QrCode, t: "QR on every label", b: "Riders scan to mark delivered or refused." },
            { i: Lightning, t: "Live dashboard", b: "Replies and scans show up instantly." },
            { i: ShoppingBag, t: "Shopify & WooCommerce", b: "Store orders arrive already scored." },
            { i: UsersThree, t: "Staff roles", b: "Staff dispatch, only owners change settings." },
          ].map((c, k) => (
            <Reveal key={c.t} delay={k * 70}>
              <div className="h-full rounded-[20px] border border-line bg-surface p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent"><c.i size={20} weight="duotone" /></span>
                <h3 className="mt-4 font-bold">{c.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- In one minute (pitch) ---------------- */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionHead tag="In one minute" title="Why ReturnZero?" center />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Who it's for", "Online sellers in Pakistan who ship cash on delivery."],
              ["The problem", "Fake and refused COD orders waste courier fees, stock and time."],
              ["Why it pays", "One saved parcel is about Rs 450. Pro costs less than seven returns."],
              ["Why it's better", "Buyers confirm by link, not phone, and the network learns from every seller."],
            ].map(([h, b], i) => (
              <Reveal key={h} delay={i * 80}>
                <div className="h-full rounded-[20px] bg-bg p-6">
                  <p className="font-mono text-xs text-accent">0{i + 1}</p>
                  <p className="mt-3 text-lg font-bold">{h}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Pricing ---------------- */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-24">
        <SectionHead tag="Pricing" title="Pays for itself in a week." sub="Start free. Upgrade when you ship more." center />
        <div className="grid gap-4 md:grid-cols-3">
          {TIERS.map((t, k) => (
            <Reveal key={t.n} delay={k * 90}>
              <div className={`flex h-full flex-col rounded-[24px] border p-7 ${t.hi ? "brand-band border-transparent text-white" : "border-line bg-surface"}`}>
                <div className="flex items-center justify-between">
                  <p className={`font-semibold ${t.hi ? "text-white/80" : "text-muted"}`}>{t.n}</p>
                  {t.hi && <span className="rounded-full bg-brand-glow px-2.5 py-0.5 text-xs font-semibold text-brand-deep">Most popular</span>}
                </div>
                <p className="mt-4 text-[38px] font-bold leading-none tracking-[-0.03em]">{t.p}<span className={`text-base font-medium ${t.hi ? "text-white/60" : "text-muted"}`}>{t.s}</span></p>
                <p className={`mt-2 text-sm ${t.hi ? "text-white/60" : "text-faint"}`}>{t.d}</p>
                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {t.f.map((x) => <li key={x} className="flex gap-2"><CheckCircle size={17} weight="fill" className={t.hi ? "text-brand-glow" : "text-accent"} />{x}</li>)}
                </ul>
                <Link href="/signup" className={`${pill} mt-8 h-11 ${t.hi ? "bg-brand-glow text-brand-deep" : "border border-line bg-bg text-ink hover:border-line-strong"}`}>{t.cta}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="px-5 pb-8">
        <Reveal>
          <div className="brand-band relative mx-auto max-w-6xl overflow-hidden rounded-[32px] px-6 py-16 text-center text-white sm:py-20">
            <div aria-hidden className="orb pointer-events-none absolute left-1/2 top-0 h-64 w-[520px] -translate-x-1/2 rounded-full bg-brand-glow opacity-20 blur-[110px]" />
            <h2 className="relative mx-auto max-w-2xl text-[32px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[48px]">Your next refused parcel doesn&apos;t have to ship.</h2>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className={pill + " bg-brand-glow text-brand-deep"}>Start free <ArrowRight size={16} weight="bold" /></Link>
              <Link href="/login" className={pill + " border border-white/20 bg-white/[.06] text-white"}>Log in</Link>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-10 text-sm text-faint">
        <Logo />
        <nav className="flex gap-6">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#features" className="hover:text-ink">Features</a>
          <a href="#pricing" className="hover:text-ink">Pricing</a>
        </nav>
        <p>Built at Air Webathon &apos;26 · Islamabad</p>
      </footer>
    </div>
  );
}

const shadow = "shadow-[0_18px_40px_-18px_rgba(6,48,42,.28)]";

const TONES = {
  light: {
    card: "border-line bg-surface", chip: "bg-accent-soft text-accent", label: "text-accent", muted: "text-muted",
    check: "text-accent", barOn: "bg-accent", barOff: "bg-line", panel: "bg-accent-soft",
  },
  mint: {
    card: "border-accent/15 bg-accent-soft", chip: "bg-surface text-accent", label: "text-accent", muted: "text-muted",
    check: "text-accent", barOn: "bg-accent", barOff: "bg-accent/15", panel: "bg-surface",
  },
  dark: {
    card: "brand-band border-transparent text-white", chip: "bg-white/10 text-brand-glow", label: "text-brand-glow", muted: "text-white/70",
    check: "text-brand-glow", barOn: "bg-brand-glow", barOff: "bg-white/15", panel: "bg-white/[.06] dots-light",
  },
} as const;

const STEPS: { icon: typeof Truck; t: string; b: string; points: string[]; tone: keyof typeof TONES; visual: React.ReactNode }[] = [
  {
    icon: ChatCircleDots, t: "Paste the chat or connect your store", tone: "light",
    b: "AI turns a customer message into a ready order in seconds.",
    points: ["WhatsApp, Instagram and Facebook chats", "Shopify and WooCommerce orders come in by themselves", "Check and edit before you save"],
    visual: (
      <div className="w-full max-w-xs">
        <div className={`rounded-2xl rounded-tl-md border border-line bg-surface p-3.5 ${shadow}`}>
          <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#1da851]"><WhatsappLogo size={13} weight="fill" /> WhatsApp</p>
          <p className="text-[13px] leading-relaxed">Please send 2 kurtas in medium. Ali Raza, G-11/2 Islamabad, 0312 4567890</p>
        </div>
        <div className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-accent"><Lightning size={14} weight="fill" /> AI builds the order</div>
        <div className={`rounded-2xl border border-line bg-surface p-3.5 text-[13px] ${shadow}`}>
          {[["Name", "Ali Raza"], ["City", "Islamabad"], ["Items", "2× Kurta (M)"], ["Amount", "Rs 5,400"]].map(([k, v]) => <div key={k} className="flex justify-between border-b border-line py-1.5 last:border-0"><span className="text-faint">{k}</span><span className="font-semibold">{v}</span></div>)}
        </div>
      </div>
    ),
  },
  {
    icon: ShieldCheck, t: "Every order gets a risk score", tone: "mint",
    b: "A 0 to 100 score tells you which orders are safe to ship.",
    points: ["Refusal history shared across sellers", "Address quality and order value", "Reasons written in plain words"],
    visual: (
      <div className="w-full max-w-xs space-y-2.5">
        <div className={`rounded-2xl border border-line bg-surface p-4 ${shadow}`}>
          <div className="flex items-center justify-between text-sm"><span className="font-mono text-faint">RZ-1047</span><span className="rounded-full bg-bad-soft px-2.5 py-1 text-xs font-semibold text-bad">High risk · 85</span></div>
          <div className="mt-3 h-1.5 rounded-full bg-sunken"><div className="h-full w-[85%] rounded-full bg-bad" /></div>
          <ul className="mt-3 space-y-1.5 text-[13px] text-muted"><li>• Refused 3 parcels across 2 sellers</li><li>• Address has no house number</li></ul>
        </div>
        <div className={`flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 text-sm ${shadow}`}>
          <span className="font-mono text-faint">RZ-1048</span><span className="rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok">Low risk · 8</span>
        </div>
      </div>
    ),
  },
  {
    icon: CheckCircle, t: "The buyer confirms with one tap", tone: "dark",
    b: "No more phone calls. The buyer answers from a simple link.",
    points: ["Confirm, fix the address or cancel", "Sent as a WhatsApp link or QR code", "No reply? The order is held, not shipped"],
    visual: (
      <div className="w-full max-w-[250px] rounded-[28px] border border-white/15 bg-white/10 p-5 text-center backdrop-blur">
        <p className="text-sm text-white/70">Ali, please confirm your order</p>
        <p className="mt-2 text-3xl font-bold">Rs 5,400</p>
        <p className="mt-1 text-xs text-white/50">Cash on delivery · RZ-1046</p>
        <div className="mt-5 rounded-2xl bg-brand-glow py-3 text-sm font-semibold text-brand-deep">Yes, confirm my order</div>
        <div className="mt-2 rounded-2xl border border-white/15 py-2.5 text-xs text-white/70">Change address</div>
        <p className="mt-3 text-xs text-white/50">I don&apos;t want this order</p>
      </div>
    ),
  },
  {
    icon: Truck, t: "Ship the sure ones", tone: "light",
    b: "Only confirmed orders reach your dispatch list.",
    points: ["Printable label with a QR code", "Rider scans to mark delivered or refused", "Every result makes the network smarter"],
    visual: (
      <div className="w-full max-w-xs space-y-2.5">
        <div className={`rounded-2xl border-2 border-black bg-white p-4 text-black ${shadow}`}>
          <div className="flex justify-between border-b-2 border-black pb-2 text-sm"><span className="font-semibold">Hira&apos;s Closet</span><span className="font-mono font-bold">RZ-1046</span></div>
          <div className="flex items-center gap-3 pt-3"><QrCode size={64} /><div><p className="text-xs">Collect</p><p className="text-2xl font-bold">Rs 5,400</p><p className="text-xs">Ali Raza · Islamabad</p></div></div>
        </div>
        <div className={`flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 text-sm ${shadow}`}>
          <span className="flex items-center gap-2 font-medium"><Truck size={16} className="text-accent" /> Scanned by rider</span><span className="font-semibold text-ok">Delivered</span>
        </div>
      </div>
    ),
  },
];

const TIERS = [
  { n: "Starter", p: "Free", s: "", d: "Up to 50 orders a month", f: ["AI order entry", "Confirmation links and QR", "Risk score on every order"], cta: "Start free" },
  { n: "Pro", p: "Rs 2,999", s: " /month", d: "Unlimited orders, up to 5 staff", f: ["Everything in Starter", "Shopify and WooCommerce", "Savings reports and labels"], cta: "Start 14-day trial", hi: true },
  { n: "Pay as you go", p: "Rs 10", s: " /order", d: "For seasonal sellers", f: ["Everything in Pro", "Pay only for confirmed orders", "No monthly fee"], cta: "Choose pay as you go" },
];
