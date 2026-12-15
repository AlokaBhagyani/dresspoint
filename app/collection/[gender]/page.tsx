import { Suspense } from "react";
import CollectionClient from "@/components/collection/CollectionClient";

export default async function GenderCollectionPage({
  params,
}: {
  params: Promise<{ gender: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <GenderCollectionContent params={params} />
    </Suspense>
  );
}

async function GenderCollectionContent({
  params,
}: {
  params: Promise<{ gender: string }>;
}) {
  const { gender } = await params;
  return <CollectionClient initialGender={gender} />;
}
