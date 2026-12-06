import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOut } from "@phosphor-icons/react/dist/ssr";
import { Logo } from "@/components/logo";
import { SideNav, MobileDock } from "@/components/nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchButton } from "@/components/search";
import { LiveOrders } from "@/components/live";
import { getCtx } from "@/lib/session";
import { logout } from "@/app/actions/auth";

export default async function ShellLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getCtx();
  if (!ctx) redirect("/login");
  if (!ctx.store && !ctx.isAdmin) redirect("/app/onboarding");
  const initials = ctx.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="no-print sticky top-0 hidden h-dvh flex-col gap-5 border-r border-line px-4 py-5 lg:flex">
        <Link href="/app" className="px-2"><Logo /></Link>
        <SearchButton />
        <SideNav isAdmin={ctx.isAdmin} hasStore={!!ctx.store} />
        <div className="mt-auto space-y-3">
          {ctx.store && (
            <div className="rounded-2xl border border-line bg-surface p-3">
              <p className="truncate text-sm font-medium text-ink">{ctx.store.name}</p>
              <p className="text-xs text-faint capitalize">{ctx.role} · Free plan</p>
            </div>
          )}
          <div className="flex items-center gap-2 px-1">
            {ctx.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ctx.avatar} alt="" className="size-8 rounded-full object-cover" />
            ) : (
              <span className="grid size-8 place-items-center rounded-full bg-sunken text-xs font-medium text-muted">{initials}</span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{ctx.name}</p>
              <p className="truncate text-xs text-faint">{ctx.email}</p>
            </div>
            <ThemeToggle />
            <form action={logout}><button aria-label="Log out" className="press grid size-9 place-items-center rounded-xl border border-line bg-surface text-muted hover:text-ink"><SignOut size={17} /></button></form>
          </div>
        </div>
      </aside>
      <header className="no-print sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/app"><Logo /></Link>
        <div className="ml-auto flex items-center gap-2">
          <div className="w-36"><SearchButton /></div>
          <ThemeToggle />
          <form action={logout}><button aria-label="Log out" className="press grid size-9 place-items-center rounded-xl border border-line bg-surface text-muted"><SignOut size={17} /></button></form>
        </div>
      </header>
      <main className="min-w-0 px-4 pb-28 pt-6 sm:px-8 lg:pb-12 lg:pt-8">
        <div className="mx-auto max-w-[1120px]">{children}</div>
      </main>
      <MobileDock />
      {ctx.store && <LiveOrders />}
    </div>
  );
}
