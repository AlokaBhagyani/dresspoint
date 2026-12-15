import { Suspense } from "react";
import HomeClient from "@/components/home/HomeClient";
import { getCachedFeaturedProducts } from "@/lib/catalog";

async function HomeWithProducts() {
  const featured = await getCachedFeaturedProducts(4);
  return <HomeClient initialProducts={featured} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeClient initialProducts={[]} />}>
      <HomeWithProducts />
    </Suspense>
  );
}
