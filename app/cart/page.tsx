import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartClient from "./CartClient";

export const metadata = {
  title: "Shopping Bag | DressPoint",
  description: "Review your selected items and proceed to checkout.",
};

export default function CartPage() {
  return (
    <main className="min-h-screen bg-[#faf7ff]">
      <Header />
      <CartClient />
      <Footer />
    </main>
  );
}