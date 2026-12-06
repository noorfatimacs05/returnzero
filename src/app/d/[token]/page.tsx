import { notFound } from "next/navigation";
import { createAnonClient } from "@/lib/supabase/server";
import { RiderFlow } from "@/components/rider-flow";

export const metadata = { title: "Delivery scan", robots: { index: false } };

export default async function Page({ params }: PageProps<"/d/[token]">) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(token)) notFound();
  const { data } = await createAnonClient().rpc("get_delivery_by_token", { t: token });
  const o = data?.[0];
  if (!o) notFound();
  return (
    <div className="min-h-dvh px-4 py-8">
      <div className="mx-auto max-w-md fade-in">
        <p className="mb-1 text-xs text-faint">Rider scan · ReturnZero</p>
        <RiderFlow token={token} order={o} />
      </div>
    </div>
  );
}
