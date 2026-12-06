import { createClient } from "@/lib/supabase/server";
import { requireStore } from "@/lib/session";
import { Card, PageHeader } from "@/components/ui";
import { AddStaff, RemoveStaff } from "@/components/team-client";

export const metadata = { title: "Team" };

type M = { user_id: string; full_name: string; email: string; role: string };

export default async function Team() {
  const ctx = await requireStore();
  const supabase = await createClient();
  const { data } = await supabase.rpc("store_team", { s: ctx.store.id });
  const team = (data || []) as M[];
  const owner = ctx.role === "owner";
  return (
    <div className="fade-in">
      <PageHeader title="Team" sub="Staff can add and dispatch orders. Only the owner can change settings, delete orders or manage the team." />
      <Card className="overflow-hidden">
        <ul className="divide-y divide-line">
          {team.map((m) => (
            <li key={m.user_id} className="flex items-center gap-3 px-5 py-3.5">
              <span className="grid size-9 place-items-center rounded-full bg-sunken text-xs font-medium text-muted">{m.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("")}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-ink">{m.full_name}{m.user_id === ctx.userId ? " (you)" : ""}</p>
                <p className="truncate text-xs text-faint">{m.email}</p>
              </div>
              <span className="rounded-full bg-sunken px-2.5 py-1 text-xs capitalize text-muted">{m.role}</span>
              {owner && m.role === "staff" && <RemoveStaff userId={m.user_id} name={m.full_name} />}
            </li>
          ))}
        </ul>
      </Card>
      {owner ? <AddStaff /> : <p className="mt-4 text-sm text-faint">Ask the store owner to add or remove team members.</p>}
    </div>
  );
}
