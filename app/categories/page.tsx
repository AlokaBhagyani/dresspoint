"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const categories = [
  {
    name: "Women's Wear",
    subtitle: "Elegance in every detail",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900",
    number: "01",
  },
  {
    name: "Men's Wear",
    subtitle: "Confidence looks good on you",
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=900",
    number: "02",
  },
  {
    name: "Accessories",
    subtitle: "The details make the difference",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900",
    number: "03",
  },
  {
    name: "Dresses",
    subtitle: "Make every moment beautiful",
    image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=900",
    number: "04",
  },
  {
    name: "Shoes",
    subtitle: "Step into your own style",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900",
    number: "05",
  },
  {
    name: "Bags",
    subtitle: "Your perfect finishing touch",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900",
    number: "06",
  },
];

export default function CategoriesPage() {
  const [search, setSearch] = useState("");

  return (
    <main className="min-h-screen bg-white text-[#21152F]">
      <Header cartCount={0} wishlistCount={0} search={search} onSearch={setSearch} />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#FBF8FF] px-6 py-24 text-center">
        <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-purple-200/40 blur-[100px]" />

        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-5 py-2 text-xs font-bold tracking-widest text-purple-700">
            <Sparkles size={15} />
            EXPLORE YOUR STYLE
          </span>

          <h1 className="mt-8 text-4xl font-black leading-tight md:text-6xl">
            Find Your Perfect
            <span className="block bg-gradient-to-r from-purple-700 to-pink-500 bg-clip-text text-transparent">
              Fashion Category.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-gray-500 md:text-base">
            Discover collections designed for every personality, occasion and moment. Your style
            journey starts here.
          </p>
        </div>
      </section>

      {/* CATEGORY GRID */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="mb-12">
          <p className="text-xs font-bold tracking-[0.25em] text-purple-600">
            THE DRESSPOINT COLLECTION
          </p>

          <h2 className="mt-3 text-3xl font-black md:text-4xl">Explore Categories</h2>

          <p className="mt-3 text-sm text-gray-400">Beautiful styles for every version of you.</p>
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.number}
              href={`/collection?category=${encodeURIComponent(category.name)}`}
              className="group relative h-[390px] overflow-hidden rounded-[25px] bg-purple-100 shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-200"
            >
              <Image
                src={category.image}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#170D2B]/90 via-black/10 to-transparent" />

              <div className="absolute bottom-0 left-0 w-full p-8 text-white">
                <p className="text-xs font-bold tracking-[0.2em] text-pink-300">
                  {category.number} / COLLECTION
                </p>

                <h3 className="mt-3 text-2xl font-black">{category.name}</h3>

                <p className="mt-2 text-sm text-white/70">{category.subtitle}</p>

                <div className="mt-6 flex items-center gap-3 text-sm font-bold transition group-hover:gap-5">
                  Explore Collection
                  <ArrowRight size={18} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* STYLE AI BANNER */}
      <section className="mx-6 mb-20 overflow-hidden rounded-[30px] bg-gradient-to-r from-[#281346] via-purple-800 to-pink-600 px-7 py-16 text-center text-white md:mx-auto md:max-w-7xl">
        <Sparkles className="mx-auto text-pink-300" size={30} />

        <h2 className="mt-6 text-3xl font-black md:text-5xl">Your Style. Your Story.</h2>

        <p className="mx-auto mt-5 max-w-lg text-sm leading-8 text-white/75">
          Let StyleAI help you discover outfits that match your personality.
        </p>

        <Link
          href="/style-ai"
          className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-purple-800 transition hover:bg-pink-100"
        >
          Discover StyleAI
          <ArrowRight size={18} />
        </Link>
      </section>

      <Footer />
    </main>
  );
}
