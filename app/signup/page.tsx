import { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AuthForm from "@/components/auth/AuthForm";

export const metadata = {
  title: "Sign Up",
};

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-[#faf7ff]">
      <Header />
      <section className="px-4 py-16 md:py-24">
        <Suspense fallback={<div className="mx-auto h-96 max-w-md animate-pulse rounded-3xl bg-white" />}>
          <AuthForm mode="signup" />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
