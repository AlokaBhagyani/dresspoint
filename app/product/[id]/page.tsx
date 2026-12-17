import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getProductWithDetails } from "@/lib/catalog";
import ProductDetailClient from "@/components/product/ProductDetailClient";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const data = await getProductWithDetails(id);

  if (!data) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${data.product.name} | DressPoint`,
    description: data.product.description,
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const data = await getProductWithDetails(id);

  if (!data) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#faf7ff]">
      <Header />
      <ProductDetailClient
        product={data.product}
        reviews={data.reviews}
        completeLook={data.completeLook}
      />
      <Footer />
    </main>
  );
}