import { notFound } from "next/navigation";
import { createAnonClient } from "@/lib/supabase/server";
import { ConfirmFlow } from "@/components/confirm-flow";
import { LogoMark } from "@/components/logo";
import type { Item } from "@/lib/utils";

export const metadata = { title: "Confirm your order", robots: { index: false } };

export default async function Page({ params }: PageProps<"/c/[token]">) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(token)) notFound();
  const supabase = createAnonClient();
  const { data } = await supabase.rpc("get_order_by_token", { t: token });
  const o = data?.[0] as { code: string; customer_name: string; address: string; city: string; items: Item[]; amount: number; status: string; store_name: string } | undefined;
  if (!o) notFound();
  return (
    <div className="min-h-dvh bg-bg px-4 py-6">
      <div className="mx-auto max-w-md fade-in">
        <div className="mb-6 flex items-center justify-between">
          <span className="text-sm font-medium">{o.store_name}</span>
          <span className="flex items-center gap-1.5 text-xs text-faint"><LogoMark className="size-5" /> Secured by ReturnZero</span>
        </div>
        <ConfirmFlow token={token} order={o} />
      </div>
    </div>
  );
}
