import { Suspense } from "react";
import CollectionClient from "@/components/collection/CollectionClient";

export const metadata = {
  title: "Collections",
};

export default function CollectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CollectionClient />
    </Suspense>
  );
}
