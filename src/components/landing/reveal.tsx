"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Fades and lifts children into view once, when they scroll into the viewport. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) { setShown(true); cleanup(); }
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); cleanup(); } }, { threshold: 0 });
    function cleanup() { io.disconnect(); window.removeEventListener("scroll", check); }
    io.observe(el);
    window.addEventListener("scroll", check, { passive: true });
    check();
    return cleanup;
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }}
      className={cn("transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none", shown ? "opacity-100 translate-y-0 blur-0" : "opacity-0 translate-y-6 blur-[2px]", className)}>
      {children}
    </div>
  );
}

/** Counts a number up when it scrolls into view. */
export function CountUp({ to, prefix = "", suffix = "", className }: { to: number; prefix?: string; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      cleanup();
      if (reduce) { setV(to); return; }
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const check = () => { if (el.getBoundingClientRect().top < window.innerHeight * 0.95) start(); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); }, { threshold: 0 });
    function cleanup() { io.disconnect(); window.removeEventListener("scroll", check); }
    io.observe(el);
    window.addEventListener("scroll", check, { passive: true });
    check();
    return cleanup;
  }, [to]);
  return <span ref={ref} className={cn("tnum", className)}>{prefix}{v.toLocaleString("en-PK")}{suffix}</span>;
}
