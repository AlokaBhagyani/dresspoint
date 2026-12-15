"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Truck,
  ShieldCheck,
  RefreshCcw,
  Search,
  Camera,
  WandSparkles,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/product/ProductCard";
import type { ProductDTO } from "@/lib/catalog";

const categories = [
  {
    name: "Women's Wear",
    href: "/collection?gender=women",
    subtitle: "Elegance in every detail",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800",
    number: "01",
  },
  {
    name: "Men's Wear",
    href: "/collection?gender=men",
    subtitle: "Confidence looks good on you",
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800",
    number: "02",
  },
  {
    name: "Accessories",
    href: "/collection?category=Accessories",
    subtitle: "The details make the difference",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800",
    number: "03",
  },
];

export default function HomeClient({
  initialProducts,
}: {
  initialProducts: ProductDTO[];
}) {
  const [search, setSearch] = useState("");

  const filteredProducts = initialProducts.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#21152F] dark:bg-[#0d0a16] dark:text-[#f4effa]">
      <Header search={search} onSearch={setSearch} />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#FBF8FF] dark:bg-[#161124]">
        <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-purple-200/40 blur-[100px]" />
        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-pink-200/50 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24 lg:px-8">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-700 shadow-sm">
              <Sparkles size={15} />
              YOUR PERSONAL AI FASHION DESTINATION
            </div>

            <h1 className="text-5xl font-black leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Fashion that
              <br />
              speaks{" "}
              <span className="bg-gradient-to-r from-purple-700 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                you.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-gray-500 md:text-lg dark:text-gray-300">
              Discover your perfect style with DressPoint. Explore beautiful collections and let AI
              help you find outfits that match your personality.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/collection"
                className="inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-purple-700 to-pink-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-1 hover:shadow-xl"
              >
                Explore Collection
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/style-ai"
                className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-7 py-4 text-sm font-bold text-purple-800 transition hover:border-purple-500 hover:bg-purple-50"
              >
                <Sparkles size={17} />
                Try StyleAI
              </Link>
            </div>

            <div className="mt-12 grid max-w-md grid-cols-3 border-t border-purple-100 pt-7 dark:border-purple-900/50">
              <div>
                <p className="text-2xl font-black">500+</p>
                <p className="mt-1 text-xs text-gray-400">Fashion Styles</p>
              </div>

              <div>
                <p className="text-2xl font-black">AI</p>
                <p className="mt-1 text-xs text-gray-400">Personal Stylist</p>
              </div>

              <div>
                <p className="text-2xl font-black">24/7</p>
                <p className="mt-1 text-xs text-gray-400">Style Inspiration</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px]">
            <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-purple-300/50 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-pink-300/50 blur-3xl" />

            <div className="relative rounded-[30px] bg-white p-3 shadow-2xl shadow-purple-200/50 dark:bg-[#1f1833]">
              <div className="relative h-[430px] w-full overflow-hidden rounded-[23px] md:h-[570px]">
                <Image
                  src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1100"
                  alt="Fashion editorial inspiration"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 540px"
                  className="object-cover"
                />
              </div>

              <div className="absolute bottom-8 left-8 right-8 rounded-2xl border border-white/70 bg-white/90 p-5 text-[#21152F] shadow-xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.2em] text-purple-600">
                      STYLE INSPIRATION
                    </p>
                    <p className="mt-2 text-lg font-bold">Your style, your story.</p>
                  </div>
                  <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
                    <WandSparkles size={24} />
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -left-7 top-16 hidden rounded-xl bg-white px-4 py-3 text-[#21152F] shadow-xl sm:block">
              <p className="text-xs font-bold text-purple-700">✨ Discover your look</p>
              <p className="mt-1 text-[10px] text-gray-400">Made for your personality</p>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="border-y border-gray-100 bg-white dark:border-purple-900/30 dark:bg-[#0d0a16]">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-9 sm:grid-cols-3 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
              <Truck size={23} />
            </div>
            <div>
              <h3 className="text-sm font-bold">Easy Shopping</h3>
              <p className="mt-1 text-xs text-gray-400">A seamless experience</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
              <ShieldCheck size={23} />
            </div>
            <div>
              <h3 className="text-sm font-bold">Secure Experience</h3>
              <p className="mt-1 text-xs text-gray-400">Shopping with confidence</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
              <RefreshCcw size={23} />
            </div>
            <div>
              <h3 className="text-sm font-bold">Easy Returns</h3>
              <p className="mt-1 text-xs text-gray-400">Customer-first service</p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-purple-600">
              EXPLORE YOUR STYLE
            </p>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">Shop by Category</h2>
            <p className="mt-3 text-sm text-gray-400">
              Find something beautiful for every moment.
            </p>
          </div>

          <Link
            href="/categories"
            className="hidden items-center gap-2 text-sm font-bold text-purple-700 sm:flex"
          >
            View All <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              href={category.href}
              key={category.name}
              className="group relative h-[350px] overflow-hidden rounded-2xl bg-gray-100"
            >
              <Image
                src={category.image}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

              <div className="absolute bottom-7 left-7 text-white">
                <p className="text-[10px] font-bold tracking-[0.2em] text-white/70">
                  {category.number} / COLLECTION
                </p>

                <h3 className="mt-3 text-2xl font-bold">{category.name}</h3>

                <p className="mt-2 text-sm text-white/75">{category.subtitle}</p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold">
                  Explore Now
                  <ArrowRight size={17} className="transition group-hover:translate-x-2" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section id="products" className="bg-[#FBF9FF] py-20 dark:bg-[#161124]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.25em] text-purple-600">
                HANDPICKED FOR YOU
              </p>
              <h2 className="mt-3 text-3xl font-black md:text-4xl">Trending Products</h2>
              <p className="mt-3 text-sm text-gray-400">
                Discover pieces you&apos;ll love to wear.
              </p>
            </div>

            <Link
              href="/collection"
              className="flex items-center gap-2 text-sm font-bold text-purple-700"
            >
              View Collection <ArrowRight size={17} />
            </Link>
          </div>

          {search && (
            <p className="mb-5 text-sm text-gray-500">
              Showing results for: <strong>{search}</strong>
            </p>
          )}

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="py-16 text-center">
              <Search size={35} className="mx-auto text-purple-300" />
              <h3 className="mt-4 text-lg font-bold">No products found</h3>
              <p className="mt-2 text-sm text-gray-400">Try searching with a different name.</p>
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-lg bg-purple-700 px-5 py-3 text-sm font-bold text-white"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      </section>

      {/* STYLEAI BANNER */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#24103E] via-[#6B21A8] to-[#D52B86] px-7 py-14 text-white md:px-16 md:py-20">
          <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-pink-400/20 blur-3xl" />

          <div className="relative grid items-center gap-12 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold">
                <Sparkles size={15} />
                INTRODUCING STYLEAI
              </span>

              <h2 className="mt-7 text-4xl font-black leading-tight md:text-5xl">
                Your personal
                <br />
                fashion stylist.
              </h2>

              <p className="mt-5 max-w-md text-sm leading-8 text-white/75">
                Not sure what to wear? Discover outfits, explore new looks and find styles that
                match your personality with your AI stylist.
              </p>

              <Link
                href="/style-ai"
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-bold text-purple-800 transition hover:-translate-y-1 hover:bg-pink-50"
              >
                Meet Your AI Stylist
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="relative mx-auto w-full max-w-sm">
              <div className="relative h-[350px] w-full overflow-hidden rounded-2xl shadow-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800"
                  alt="Fashion inspiration"
                  fill
                  sizes="(max-width: 768px) 100vw, 384px"
                  className="object-cover"
                />
              </div>

              <div className="absolute -bottom-5 -left-5 rounded-xl bg-white p-5 text-gray-900 shadow-xl">
                <p className="text-xs font-bold text-purple-600">STYLEAI ✨</p>
                <p className="mt-2 font-bold">Discover your look.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISUAL SEARCH */}
      <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-8">
        <div className="grid items-center gap-10 rounded-[28px] border border-purple-100 bg-[#FBF9FF] p-7 md:grid-cols-2 md:p-12 dark:border-purple-900/40 dark:bg-[#161124]">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-purple-600">
              SEARCH DIFFERENTLY
            </p>

            <h2 className="mt-4 text-4xl font-black leading-tight md:text-5xl">
              See it. Upload it.
              <br />
              <span className="bg-gradient-to-r from-purple-700 to-pink-500 bg-clip-text text-transparent">
                Find it.
              </span>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-8 text-gray-500 dark:text-gray-300">
              Found an outfit you love? Upload a photo and discover similar fashion pieces with
              DressPoint Visual Search.
            </p>

            <Link
              href="/visual-search"
              className="mt-7 inline-flex items-center gap-3 rounded-xl bg-purple-700 px-6 py-4 text-sm font-bold text-white transition hover:bg-pink-600"
            >
              <Camera size={18} />
              Try Visual Search
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-purple-200 bg-white p-10 text-center dark:border-purple-800 dark:bg-[#1f1833]">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-purple-50 text-purple-700">
              <Search size={32} />
            </div>

            <h3 className="mt-6 text-xl font-bold">Find your perfect match</h3>

            <p className="mt-3 text-sm leading-7 text-gray-400">
              Your next favourite outfit starts with an image.
            </p>

            <Link
              href="/visual-search"
              className="mt-6 inline-flex rounded-xl border border-purple-200 px-6 py-3 text-sm font-bold text-purple-700 transition hover:bg-purple-50"
            >
              Explore Visual Search
            </Link>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-[#F8F3FF] px-6 py-16 dark:bg-[#161124]">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-purple-700 shadow-sm">
            <span className="text-2xl">✨</span>
          </div>

          <h2 className="mt-5 text-3xl font-black">A little more style in your inbox.</h2>

          <p className="mt-4 text-sm leading-7 text-gray-500 dark:text-gray-300">
            Stay inspired with the latest fashion trends, new collections and style inspiration.
          </p>

          <a
            href="mailto:hello@dresspoint.example"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-purple-700 px-7 py-4 text-sm font-bold text-white transition hover:bg-pink-600"
          >
            Get in Touch <ArrowRight size={17} />
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
