import { CartProvider } from "@/components/CartContext";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CartDrawer from "@/components/CartDrawer";
import { Faq, Features, FindFit, Footer, Inside, Join, Marquee, Shop, Story } from "@/components/Sections";

export default function Home() {
  return (
    <CartProvider>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Inside />
        <Features />
        <FindFit />
        <Shop />
        <Story />
        <Faq />
        <Join />
      </main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
