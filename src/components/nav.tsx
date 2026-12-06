"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SquaresFour, Package, PlusCircle, Truck, PlugsConnected, UsersThree, GearSix, ShieldCheck, type Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: Icon; exact?: boolean };

export const NAV: Item[] = [
  { href: "/app", label: "Overview", icon: SquaresFour, exact: true },
  { href: "/app/orders", label: "Orders", icon: Package },
  { href: "/app/orders/new", label: "New order", icon: PlusCircle, exact: true },
  { href: "/app/dispatch", label: "Dispatch", icon: Truck },
  { href: "/app/connect", label: "Connect store", icon: PlugsConnected },
  { href: "/app/team", label: "Team", icon: UsersThree },
  { href: "/app/settings", label: "Settings", icon: GearSix },
];

function isActive(path: string, it: Item) {
  if (it.exact) return path === it.href;
  if (it.href === "/app/orders") return path.startsWith("/app/orders") && path !== "/app/orders/new";
  return path.startsWith(it.href);
}

export function SideNav({ isAdmin, hasStore }: { isAdmin: boolean; hasStore: boolean }) {
  const path = usePathname();
  const items = [...(hasStore ? NAV : []), ...(isAdmin ? [{ href: "/app/admin", label: "Platform admin", icon: ShieldCheck }] : [])];
  return (
    <nav className="space-y-0.5" aria-label="Main">
      {items.map((it) => {
        const active = isActive(path, it);
        const I = it.icon;
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined}
            className={cn("press flex items-center gap-3 rounded-xl px-3 h-10 text-[14px]", active ? "bg-surface text-ink font-medium border border-line" : "text-muted hover:text-ink border border-transparent")}>
            <I size={19} weight={active ? "fill" : "regular"} />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

const DOCK: Item[] = [
  { href: "/app", label: "Home", icon: SquaresFour, exact: true },
  { href: "/app/orders", label: "Orders", icon: Package },
  { href: "/app/orders/new", label: "New", icon: PlusCircle, exact: true },
  { href: "/app/dispatch", label: "Dispatch", icon: Truck },
  { href: "/app/settings", label: "More", icon: GearSix },
];

export function MobileDock() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="no-print fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-2xl border border-line bg-surface/90 px-1 py-1.5 backdrop-blur-xl lg:hidden">
      {DOCK.map((it) => {
        const active = isActive(path, it) || (it.href === "/app/settings" && /\/app\/(settings|team|connect|admin)/.test(path));
        const I = it.icon;
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined}
            className={cn("press flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px]", active ? "text-ink font-medium" : "text-faint")}>
            <I size={22} weight={active ? "fill" : "regular"} />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
