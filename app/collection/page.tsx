"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { DEMO_PRODUCTS } from "@/lib/demo-catalog";

const categories = ["All", "Women's Wear", "Men's Wear", "Accessories"];

export default function CollectionPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [wishlist, setWishlist] = useState<string[]>([]);

  const filteredProducts = DEMO_PRODUCTS.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    if (sort === "low") return a.price - b.price;
    if (sort === "high") return b.price - a.price;
    return a.id.localeCompare(b.id);
  });

  function toggleWishlist(id: string) {
    setWishlist((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  return (
    <main className="min-h-screen bg-white text-[#21152F]">
      <Header cartCount={0} wishlistCount={wishlist.length} search={search} onSearch={setSearch} />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F8F3FF] px-6 py-20 text-center">
        <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-purple-300/30 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-pink-300/30 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <p className="text-xs font-bold tracking-[0.3em] text-purple-600">
            THE DRESSPOINT COLLECTION
          </p>

          <h1 className="mt-5 text-4xl font-black sm:text-6xl">
            Find your
            <span className="block bg-gradient-to-r from-purple-700 to-pink-500 bg-clip-text text-transparent">
              perfect style.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            Explore our handpicked fashion collections. Discover beautiful styles made for every
            moment.
          </p>

          <div className="mx-auto mt-8 flex max-w-xl items-center rounded-2xl border border-purple-100 bg-white p-2 shadow-lg shadow-purple-100/50">
            <span className="px-3 text-xl text-purple-500">⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your favourite styles..."
              aria-label="Search collection"
              className="w-full bg-transparent px-2 py-3 text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => setSearch("")}
              className="rounded-xl bg-purple-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-pink-600"
            >
              Clear
            </button>
          </div>
        </div>
      </section>

      {/* COLLECTION */}
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-purple-600">
              EXPLORE &amp; DISCOVER
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">Our Collection</h2>
            <p className="mt-3 text-sm text-gray-400">Find pieces that express your personality.</p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500" htmlFor="sort">
              Sort by
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-purple-100 bg-white px-4 py-3 text-sm font-medium outline-none focus:border-purple-500"
            >
              <option value="featured">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* CATEGORY FILTERS */}
        <div className="mb-10 flex flex-wrap gap-3">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-6 py-3 text-sm font-bold transition ${
                category === item
                  ? "bg-purple-700 text-white shadow-lg shadow-purple-200"
                  : "border border-purple-100 bg-white text-gray-500 hover:border-purple-400 hover:text-purple-700"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* PRODUCT COUNT */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing <span className="font-bold text-purple-700">{filteredProducts.length}</span>{" "}
            products
          </p>
          <p className="text-xs text-gray-400">Made for your style ✨</p>
        </div>

        {/* PRODUCTS GRID */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-7">
            {filteredProducts.map((product) => (
              <article key={product.id} className="group min-w-0">
                <div className="relative overflow-hidden rounded-2xl bg-[#F8F5FC]">
                  <Link
                    href={`/virtual-try-on?product=${product.id}`}
                    className="relative block h-[230px] w-full sm:h-[320px]"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition duration-700 group-hover:scale-110"
                    />
                  </Link>

                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-2 text-[9px] font-bold tracking-wider text-purple-700 shadow-sm">
                    {product.tag}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label="Toggle wishlist"
                    aria-pressed={wishlist.includes(product.id)}
                    className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow-sm transition hover:scale-110 ${
                      wishlist.includes(product.id) ? "text-pink-500" : "text-gray-500"
                    }`}
                  >
                    {wishlist.includes(product.id) ? "♥" : "♡"}
                  </button>

                  <Link
                    href={`/virtual-try-on?product=${product.id}`}
                    className="absolute bottom-3 left-3 right-3 rounded-xl bg-white/95 py-3 text-center text-xs font-bold text-purple-800 shadow-lg transition hover:bg-purple-700 hover:text-white"
                  >
                    Try On →
                  </Link>
                </div>

                <div className="mt-4">
                  <p className="text-[10px] text-gray-400 sm:text-xs">{product.category}</p>

                  <Link href={`/virtual-try-on?product=${product.id}`}>
                    <h3 className="mt-2 truncate text-sm font-bold transition hover:text-purple-700 sm:text-base">
                      {product.name}
                    </h3>
                  </Link>

                  <p className="mt-2 text-sm font-black text-purple-800">
                    ${product.price.toFixed(2)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-[#F8F3FF] px-6 py-20 text-center">
            <div className="text-5xl">🔍</div>
            <h3 className="mt-5 text-xl font-bold">No products found</h3>
            <p className="mt-2 text-sm text-gray-500">
              Try another search or choose a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-6 rounded-xl bg-purple-700 px-6 py-3 text-sm font-bold text-white hover:bg-pink-600"
            >
              Show All Products
            </button>
          </div>
        )}
      </section>

      {/* STYLE PROMO */}
      <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-8">
        <div className="rounded-[28px] bg-gradient-to-r from-[#291344] to-[#A42B91] px-7 py-12 text-center text-white sm:px-12">
          <p className="text-xs font-bold tracking-[0.25em] text-pink-200">
            NEED A LITTLE INSPIRATION?
          </p>
          <h2 className="mt-4 text-3xl font-black sm:text-4xl">Let AI find your style.</h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-white/70">
            Discover outfit ideas and get inspired by your personal AI stylist.
          </p>
          <Link
            href="/style-ai"
            className="mt-7 inline-flex rounded-xl bg-white px-7 py-4 text-sm font-bold text-purple-800 transition hover:bg-pink-100"
          >
            Explore StyleAI ✨
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
