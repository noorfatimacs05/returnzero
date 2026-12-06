import Link from "next/link";
import { requireStore } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import { SettingsForm } from "@/components/settings-form";

export const metadata = { title: "Settings" };

export default async function Settings() {
  const ctx = await requireStore();
  return (
    <div className="fade-in">
      <PageHeader title="Settings" sub="How ReturnZero works for your store." />
      <SettingsForm store={ctx.store} canEdit={ctx.role === "owner"} />
      <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted lg:hidden">
        <Link href="/app/connect" className="underline underline-offset-4">Connect store</Link>
        <Link href="/app/team" className="underline underline-offset-4">Team</Link>
        {ctx.isAdmin && <Link href="/app/admin" className="underline underline-offset-4">Platform admin</Link>}
      </div>
    </div>
  );
}
