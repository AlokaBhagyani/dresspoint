import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProfileClient from "@/components/profile/ProfileClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDb, orders, profiles } from "@/db";

export const metadata = {
  title: "Profile",
};

async function ProfileContent() {
  await connection();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/profile");
  }

  const db = getDb();
  let [profile] = await db.select().from(profiles).where(eq(profiles.id, user.id)).limit(1);

  if (!profile) {
    const [inserted] = await db
      .insert(profiles)
      .values({
        id: user.id,
        email: user.email ?? "",
        fullName:
          (user.user_metadata?.full_name as string | undefined) ??
          (user.user_metadata?.name as string | undefined) ??
          "",
        avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? "",
      })
      .onConflictDoNothing()
      .returning();
    profile = inserted;
  }

  const orderCountRow = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders)
    .where(eq(orders.userId, user.id));

  return (
    <ProfileClient
      initialProfile={{
        id: user.id,
        email: profile?.email ?? user.email ?? "",
        fullName: profile?.fullName ?? "",
        role: profile?.role ?? "customer",
        savedSizes: profile?.savedSizes ?? {},
      }}
      orderCount={orderCountRow[0]?.count ?? 0}
    />
  );
}

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#faf7ff]">
      <Header />
      <section className="px-4 py-12 md:px-6">
        <Suspense
          fallback={
            <div className="mx-auto h-80 max-w-4xl animate-pulse rounded-3xl bg-white" />
          }
        >
          <ProfileContent />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}