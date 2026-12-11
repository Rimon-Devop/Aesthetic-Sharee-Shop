import { listProducts } from "@/lib/db";
import { StoreProvider } from "@/components/store/StoreContext";
import { Nav } from "@/components/store/Nav";
import { Loader, Hero, Ticker } from "@/components/store/Intro";
import { Moods, TryLook, PickSilk } from "@/components/store/Looks";
import { Rail, Muse, FeelDrape } from "@/components/store/Rack";
import { Reels, Bridal, Weave } from "@/components/store/Motion";
import { CartDrawer, QuickView, Toast, Reveal, Footer } from "@/components/store/Overlays";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await listProducts();
  return (
    <StoreProvider products={products}>
      <Loader />
      <Nav />
      <main>
        <Hero />
        <Moods />
        <TryLook />
        <PickSilk />
        <Rail />
        <Muse />
        <FeelDrape />
        <Reels />
        <Bridal />
        <Weave />
      </main>
      <Footer />
      <Ticker />
      <CartDrawer />
      <QuickView />
      <Toast />
      <Reveal />
    </StoreProvider>
  );
}
