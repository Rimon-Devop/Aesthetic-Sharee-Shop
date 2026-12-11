import { listProducts } from "@/lib/db";
import { StoreProvider } from "@/components/store/StoreContext";
import { PageShell } from "@/components/store/PageShell";
import { CheckoutForm } from "./CheckoutForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout — THARI" };

export default async function Checkout({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const { cancelled } = await searchParams;
  return (
    <StoreProvider products={await listProducts()}>
      <PageShell step="Checkout">
        <CheckoutForm cancelled={cancelled === "1"} />
      </PageShell>
    </StoreProvider>
  );
}
