"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { pollEvents } from "@/app/actions/public";

/**
 * Live updates. Polls our own server (not Supabase directly) every 4s, so it works on
 * networks that block third-party websockets. New buyer / rider / webhook events show a toast
 * and refresh the current page.
 */
export function LiveOrders() {
  const router = useRouter();
  const since = useRef(new Date().toISOString());
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const r = await pollEvents(since.current);
        if (!alive) return;
        since.current = r.now;
        const outside = r.events.filter((e) => e.actor !== "seller");
        outside.forEach((e) => toast(`${e.orders?.code ?? "Order"} · ${e.note ?? e.type}`, { description: e.actor === "customer" ? "Buyer replied just now" : e.actor === "rider" ? "Rider update" : "Automation" }));
        if (r.events.length) router.refresh();
      } catch {}
    };
    const id = setInterval(tick, 4000);
    return () => { alive = false; clearInterval(id); };
  }, [router]);
  return null;
}
