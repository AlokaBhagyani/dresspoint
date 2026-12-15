"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal, Sparkles, X, ChevronLeft, ChevronRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/product/ProductCard";
import { useDebounce } from "@/hooks/useDebounce";
import type { ProductPageResult } from "@/lib/catalog";

const GENDER_TABS = [
  { id: "all", label: "All" },
  { id: "women", label: "Women" },
  { id: "men", label: "Men" },
  { id: "kids", label: "Kids" },
  { id: "ai-picks", label: "AI Picks" },
] as const;

const CATEGORIES = [
  "All",
  "Dresses",
  "Tops",
  "Bottoms",
  "Suits",
  "Outerwear",
  "Shoes",
  "Bags",
  "Accessories",
];

const COLORS = ["all", "black", "white", "ivory", "pink", "blue", "beige", "green", "purple"];
const SIZES = ["all", "XS", "S", "M", "L", "XL", "One Size"];
const OCCASIONS = ["all", "casual", "summer", "beach", "office", "wedding", "party", "date"];
const PRICE_RANGES = [
  { id: "all", label: "All Prices", min: undefined, max: undefined },
  { id: "under50", label: "Under $50", min: 0, max: 50 },
  { id: "50to100", label: "$50 – $100", min: 50, max: 100 },
  { id: "over100", label: "$100+", min: 100, max: undefined },
];

export default function CollectionClient({
  initialGender,
}: {
  initialGender?: string;
}) {
  const searchParams = useSearchParams();

  const paramGender = initialGender ?? searchParams.get("gender") ?? "all";
  const paramCategory = searchParams.get("category") ?? "All";
  const paramSearch = searchParams.get("search") ?? "";

  const [gender, setGender] = useState<string>(
    ["all", "women", "men", "kids", "ai-picks"].includes(paramGender) ? paramGender : "all"
  );
  const [category, setCategory] = useState<string>(
    CATEGORIES.includes(paramCategory) ? paramCategory : "All"
  );
  const [color, setColor] = useState("all");
  const [size, setSize] = useState("all");
  const [occasion, setOccasion] = useState("all");
  const [priceRangeId, setPriceRangeId] = useState("all");
  const [sort, setSort] = useState("featured");
  const [search, setSearch] = useState(paramSearch);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const selectedPriceRange =
    PRICE_RANGES.find((r) => r.id === priceRangeId) ?? PRICE_RANGES[0];

  const queryParams = new URLSearchParams();
  queryParams.set("gender", gender);
  if (category !== "All") queryParams.set("category", category);
  if (color !== "all") queryParams.set("color", color);
  if (size !== "all") queryParams.set("size", size);
  if (occasion !== "all") queryParams.set("occasion", occasion);
  if (typeof selectedPriceRange.min === "number") {
    queryParams.set("minPrice", String(selectedPriceRange.min));
  }
  if (typeof selectedPriceRange.max === "number") {
    queryParams.set("maxPrice", String(selectedPriceRange.max));
  }
  if (debouncedSearch.trim()) queryParams.set("search", debouncedSearch.trim());
  queryParams.set("sort", sort);
  queryParams.set("page", String(page));
  queryParams.set("limit", "12");

  const queryString = queryParams.toString();

  const { data, isLoading, isError, refetch } = useQuery<ProductPageResult>({
    queryKey: ["products", queryString],
    queryFn: async () => {
      const res = await fetch(`/api/products?${queryString}`);
      if (!res.ok) throw new Error("Failed to fetch products");
      return res.json();
    },
  });

  const resetFilters = () => {
    setGender("all");
    setCategory("All");
    setColor("all");
    setSize("all");
    setOccasion("all");
    setPriceRangeId("all");
    setSort("featured");
    setSearch("");
    setPage(1);
  };

  const hasActiveFilters =
    gender !== "all" ||
    category !== "All" ||
    color !== "all" ||
    size !== "all" ||
    occasion !== "all" ||
    priceRangeId !== "all" ||
    search.trim().length > 0;

  return (
    <main className="min-h-screen bg-white text-[#21152F] dark:bg-[#0d0a16] dark:text-[#f4effa]">
      <Header
        search={search}
        onSearch={(v) => {
          setSearch(v);
          setPage(1);
        }}
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F8F3FF] px-6 py-16 text-center dark:bg-[#161124]">
        <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-purple-300/30 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-pink-300/30 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <p className="text-xs font-bold tracking-[0.3em] text-purple-600">
            THE DRESSPOINT COLLECTION
          </p>

          <h1 className="mt-4 font-serif text-4xl font-black sm:text-6xl">
            Find your
            <span className="block bg-gradient-to-r from-purple-700 to-pink-500 bg-clip-text italic text-transparent">
              perfect style.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base dark:text-gray-300">
            Explore our curated catalog across Women, Men, Kids, and StyleAI Picks.
          </p>

          <div className="mx-auto mt-7 flex max-w-xl items-center rounded-2xl border border-purple-100 bg-white p-2 shadow-lg shadow-purple-100/50 dark:border-purple-900/50 dark:bg-[#1f1833]">
            <span className="px-3 text-xl text-purple-500">⌕</span>
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search dresses, blazers, linen, sneakers..."
              aria-label="Search collection"
              className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="rounded-xl bg-purple-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-pink-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* COLLECTION CONTENT */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        {/* Gender / Collection Tabs */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-purple-100 pb-5 dark:border-purple-900/40">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Collections">
            {GENDER_TABS.map((tab) => (
              <button
                type="button"
                role="tab"
                aria-selected={gender === tab.id}
                key={tab.id}
                onClick={() => {
                  setGender(tab.id);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                  gender === tab.id
                    ? "bg-[#111729] text-white shadow-md"
                    : "border border-purple-100 bg-white text-gray-600 hover:border-purple-400 hover:text-purple-700 dark:border-purple-900/50 dark:bg-[#161124] dark:text-gray-300"
                }`}
              >
                {tab.id === "ai-picks" && <Sparkles size={14} className="text-pink-400" />}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              className="inline-flex items-center gap-2 rounded-xl border border-purple-200 px-4 py-2.5 text-xs font-bold text-purple-800 hover:bg-purple-50 dark:border-purple-800 dark:text-purple-200"
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <label className="sr-only" htmlFor="sort">
              Sort products
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-purple-100 bg-white px-4 py-2.5 text-xs font-bold outline-none focus:border-purple-500 dark:border-purple-900/50 dark:bg-[#161124]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => {
                setCategory(item);
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === item
                  ? "bg-purple-700 text-white shadow-sm"
                  : "border border-gray-200 bg-white text-gray-500 hover:border-purple-400 hover:text-purple-700 dark:border-purple-900/50 dark:bg-[#161124] dark:text-gray-300"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Expandable Filter Panel */}
        {filtersOpen && (
          <div className="mb-8 grid gap-5 rounded-3xl border border-purple-100 bg-[#FBF9FF] p-6 sm:grid-cols-2 lg:grid-cols-4 dark:border-purple-900/40 dark:bg-[#161124]">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-purple-600">
                Price Range
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRICE_RANGES.map((r) => (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => {
                      setPriceRangeId(r.id);
                      setPage(1);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      priceRangeId === r.id
                        ? "bg-purple-700 text-white"
                        : "bg-white text-gray-600 dark:bg-[#1f1833] dark:text-gray-300"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-purple-600">
                Color
              </p>
              <div className="flex flex-wrap gap-1.5">
                {COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => {
                      setColor(c);
                      setPage(1);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize ${
                      color === c
                        ? "bg-purple-700 text-white"
                        : "bg-white text-gray-600 dark:bg-[#1f1833] dark:text-gray-300"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-purple-600">
                Size
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SIZES.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => {
                      setSize(s);
                      setPage(1);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      size === s
                        ? "bg-purple-700 text-white"
                        : "bg-white text-gray-600 dark:bg-[#1f1833] dark:text-gray-300"
                    }`}
                  >
                    {s === "all" ? "All" : s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-purple-600">
                Occasion
              </p>
              <div className="flex flex-wrap gap-1.5">
                {OCCASIONS.map((o) => (
                  <button
                    type="button"
                    key={o}
                    onClick={() => {
                      setOccasion(o);
                      setPage(1);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize ${
                      occasion === o
                        ? "bg-purple-700 text-white"
                        : "bg-white text-gray-600 dark:bg-[#1f1833] dark:text-gray-300"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Product Count + Reset */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            {isLoading ? (
              "Loading collection..."
            ) : (
              <>
                Showing{" "}
                <span className="font-bold text-purple-700">{data?.items.length ?? 0}</span> of{" "}
                <span className="font-bold">{data?.total ?? 0}</span> products
              </>
            )}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-purple-700 hover:underline"
            >
              <X size={13} /> Reset all filters
            </button>
          )}
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-7">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-[230px] rounded-2xl bg-purple-50 md:h-[320px]" />
                <div className="mt-3 h-3 w-1/3 rounded bg-gray-100" />
                <div className="mt-2 h-4 w-3/4 rounded bg-gray-100" />
                <div className="mt-2 h-4 w-1/4 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && !isLoading && (
          <div className="rounded-3xl bg-red-50 px-6 py-16 text-center">
            <h3 className="text-lg font-bold text-red-800">Unable to load products</h3>
            <p className="mt-2 text-sm text-red-600">
              There was a problem loading the catalog. Please try again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 rounded-xl bg-[#111729] px-6 py-3 text-sm font-bold text-white"
            >
              Retry
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!isLoading && !isError && data && data.items.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-7">
              {data.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <nav
                aria-label="Collection pagination"
                className="mt-12 flex items-center justify-center gap-2"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold disabled:opacity-40"
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                {Array.from({ length: data.totalPages }).map((_, idx) => {
                  const p = idx + 1;
                  return (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setPage(p)}
                      className={`h-9 w-9 rounded-xl text-xs font-bold ${
                        page === p
                          ? "bg-purple-700 text-white"
                          : "border border-gray-200 text-gray-600 hover:border-purple-400"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={page >= data.totalPages}
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold disabled:opacity-40"
                >
                  Next <ChevronRight size={14} />
                </button>
              </nav>
            )}
          </>
        )}

        {/* Empty State */}
        {!isLoading && !isError && data && data.items.length === 0 && (
          <div className="rounded-3xl bg-[#F8F3FF] px-6 py-20 text-center dark:bg-[#161124]">
            <div className="text-5xl">🔍</div>
            <h3 className="mt-5 text-xl font-bold">No products found</h3>
            <p className="mt-2 text-sm text-gray-500">
              Try clearing your filters or searching for another style.
            </p>
            <button
              type="button"
              onClick={resetFilters}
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
