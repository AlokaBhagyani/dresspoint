import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CheckoutClient from "@/app/components/chechout/CheckoutClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDb, profiles } from "@/db";

export const metadata = {
  title: "Checkout",
};

async function CheckoutContent() {
  await connection();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/checkout");
  }

  const db = getDb();
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  const initialFullName =
    profile?.fullName ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    "";

  return (
    <CheckoutClient
      userEmail={user.email ?? ""}
      initialFullName={initialFullName}
    />
  );
}

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-[#faf7ff]">
      <Header />
      <section className="px-4 py-12 md:px-6">
        <Suspense
          fallback={
            <div className="mx-auto h-96 max-w-6xl animate-pulse rounded-3xl bg-white" />
          }
        >
          <CheckoutContent />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
