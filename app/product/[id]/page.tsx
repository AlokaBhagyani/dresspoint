import { Suspense } from "react";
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

async function ProductContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getProductWithDetails(id);

  if (!data) {
    notFound();
  }

  return (
    <ProductDetailClient
      product={data.product}
      reviews={data.reviews}
      completeLook={data.completeLook}
    />
  );
}

export default function ProductPage({ params }: PageProps) {
  return (
    <main className="min-h-screen bg-[#faf7ff]">
      <Header />
      <Suspense
        fallback={
          <div className="mx-auto my-12 h-96 max-w-6xl animate-pulse rounded-3xl bg-white" />
        }
      >
        <ProductContent params={params} />
      </Suspense>
      <Footer />
    </main>
  );
}