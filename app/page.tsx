import { Suspense } from "react";
import HomeClient from "@/components/home/HomeClient";
import { getCachedFeaturedProducts } from "@/lib/catalog";

async function HomeWithProducts() {
  let featured: Awaited<ReturnType<typeof getCachedFeaturedProducts>> = [];
  try {
    featured = await getCachedFeaturedProducts(4);
  } catch (error) {
    console.error("Failed to load featured products:", error);
    featured = [];
  }
  return <HomeClient initialProducts={featured} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeClient initialProducts={[]} />}>
      <HomeWithProducts />
    </Suspense>
  );
}