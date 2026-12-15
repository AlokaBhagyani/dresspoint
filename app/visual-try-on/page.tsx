import { Suspense } from "react";
import { redirect } from "next/navigation";

async function RedirectWithQuery({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product } = await searchParams;
  redirect(product ? `/virtual-try-on?product=${encodeURIComponent(product)}` : "/virtual-try-on");
  return null;
}

export default function VisualTryOnRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <RedirectWithQuery searchParams={searchParams} />
    </Suspense>
  );
}
