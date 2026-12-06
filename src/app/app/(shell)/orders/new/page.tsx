import { requireStore } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import { NewOrder } from "@/components/new-order";

export const metadata = { title: "New order" };

export default async function Page() {
  await requireStore();
  return (
    <div className="fade-in">
      <PageHeader title="New order" sub="Paste the customer's WhatsApp or Instagram message. AI fills in the order for you." />
      <NewOrder />
    </div>
  );
}
