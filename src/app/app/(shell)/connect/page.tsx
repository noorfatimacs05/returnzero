import { ShoppingBag, Storefront, Code, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { requireStore } from "@/lib/session";
import { getOrigin } from "@/lib/origin";
import { Card, PageHeader } from "@/components/ui";
import { CopyField, RotateKey } from "@/components/connect-client";

export const metadata = { title: "Connect store" };

export default async function Connect() {
  const ctx = await requireStore();
  const url = `${await getOrigin()}/api/hooks/${ctx.store.webhook_key}`;
  const curl = `curl -X POST ${url} \\\n  -H "Content-Type: application/json" \\\n  -d '{"customer_name":"Ali Raza","phone":"03124567890","address":"House 12, Street 4, G-11/2","city":"Islamabad","amount":5400,"items":[{"name":"Black kurta","qty":2,"price":2700}]}'`;
  return (
    <div className="fade-in">
      <PageHeader title="Connect your store" sub="New orders flow in by themselves. Each one is scored and the buyer is asked to confirm." />
      <Card className="p-5">
        <h2 className="font-medium">Your private order link (webhook)</h2>
        <p className="mt-1 text-sm text-muted">Paste this into your store once. Anyone with this link can send orders to your account, so keep it private.</p>
        <div className="mt-4"><CopyField value={url} /></div>
        {ctx.role === "owner" && <div className="mt-3"><RotateKey /></div>}
      </Card>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Guide icon={<ShoppingBag size={20} weight="fill" />} title="Shopify" steps={["Settings → Notifications → Webhooks", "Create webhook, event: Order creation, format: JSON", "Paste your order link as the URL and save"]} />
        <Guide icon={<Storefront size={20} weight="fill" />} title="WooCommerce" steps={["WooCommerce → Settings → Advanced → Webhooks", "Add webhook, topic: Order created, status: Active", "Paste your order link as the Delivery URL and save"]} />
        <Guide icon={<WhatsappLogo size={20} weight="fill" />} title="WhatsApp and Instagram" steps={["No setup needed", "Copy the buyer's message", "Paste it on New order, and AI builds the order"]} />
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2"><Code size={20} weight="fill" /><h3 className="font-medium">Custom website</h3></div>
          <p className="mb-2 text-sm text-muted">Send a POST with JSON when an order is placed:</p>
          <pre className="overflow-x-auto rounded-xl bg-sunken p-3 font-mono text-[11px] leading-relaxed text-muted">{curl}</pre>
        </Card>
      </div>
    </div>
  );
}

function Guide({ icon, title, steps }: { icon: React.ReactNode; title: string; steps: string[] }) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center gap-2">{icon}<h3 className="font-medium">{title}</h3></div>
      <ol className="space-y-2 text-sm">
        {steps.map((s, i) => <li key={s} className="flex gap-3"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-sunken text-[11px] text-muted tnum">{i + 1}</span><span className="text-ink">{s}</span></li>)}
      </ol>
    </Card>
  );
}
