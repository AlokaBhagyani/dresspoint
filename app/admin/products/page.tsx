"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { PlusCircle, CheckCircle2, AlertCircle, Package } from "lucide-react";

type ProductItem = {
  id: string;
  name: string;
  category: string;
  gender: string;
  priceCents: number;
  stock: number;
  badge: string | null;
  images: string[];
};

const INITIAL_FORM = {
  name: "",
  description: "",
  gender: "women",
  category: "Dresses",
  price: "",
  oldPrice: "",
  colors: "Black, Red",
  sizes: "XS, S, M, L",
  occasions: "wedding, party, date",
  tags: "elegant, evening",
  images: "",
  badge: "NEW",
  stock: "25",
  isAiPick: true,
};

export default function AdminProductsPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadProducts = async () => {
    try {
      const res = await fetch("/api/admin/products");
      const data = await res.json();
      if (res.ok && Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch {
      // ignore initial load error
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to add product");
      }

      setMessage({
        type: "success",
        text: `"${data.product.name}" added successfully!`,
      });
      setForm(INITIAL_FORM);
      loadProducts();
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf7ff]">
      <AdminNav />

      <section className="mx-auto max-w-6xl px-4 py-10 md:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-purple-600">
              ADMIN PANEL
            </p>
            <h1 className="mt-1 text-3xl font-black text-[#24123f]">
              Manage Products
            </h1>
          </div>
          <Link
            href="/style-ai"
            className="rounded-xl bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-200"
          >
            Test in StyleAI →
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Add Product Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-7"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#24123f]">
              <PlusCircle size={20} className="text-purple-600" />
              Add New Product
            </h2>

            {message && (
              <div
                className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
                  message.type === "success"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {message.type === "success" ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <AlertCircle size={16} />
                )}
                {message.text}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Product Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Silk Evening Gown"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the fabric, fit, and style..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Price ($) *
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="89.00"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Old Price ($) (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={form.oldPrice}
                  onChange={(e) =>
                    setForm({ ...form, oldPrice: e.target.value })
                  }
                  placeholder="120.00"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Gender
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                >
                  <option value="women">Women</option>
                  <option value="men">Men</option>
                  <option value="kids">Kids</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Category
                </label>
                <input
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder="Dresses, Tops, Suits..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Colors (comma separated)
                </label>
                <input
                  value={form.colors}
                  onChange={(e) => setForm({ ...form, colors: e.target.value })}
                  placeholder="Black, Red, Ivory"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Sizes (comma separated)
                </label>
                <input
                  value={form.sizes}
                  onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                  placeholder="XS, S, M, L, XL"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Occasions (comma separated)
                </label>
                <input
                  value={form.occasions}
                  onChange={(e) =>
                    setForm({ ...form, occasions: e.target.value })
                  }
                  placeholder="wedding, party, casual"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Badge
                </label>
                <select
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                >
                  <option value="">None</option>
                  <option value="NEW">NEW</option>
                  <option value="SALE">SALE</option>
                  <option value="TRENDING">TRENDING</option>
                  <option value="BEST SELLER">BEST SELLER</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Image URL(s) (comma separated) *
                </label>
                <input
                  required
                  value={form.images}
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Stock
                </label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                />
              </div>

              <div className="flex items-center gap-2 pt-5">
                <input
                  id="isAiPick"
                  type="checkbox"
                  checked={form.isAiPick}
                  onChange={(e) =>
                    setForm({ ...form, isAiPick: e.target.checked })
                  }
                  className="h-4 w-4 accent-purple-600"
                />
                <label
                  htmlFor="isAiPick"
                  className="text-sm font-medium text-gray-700"
                >
                  Mark as AI Pick
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Adding Product..." : "Add Product"}
            </button>
          </form>

          {/* Current Products List */}
          <div className="rounded-3xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#24123f]">
              <Package size={20} className="text-purple-600" />
              Store Products ({products.length})
            </h2>
            <div className="max-h-[600px] space-y-3 overflow-y-auto pr-1">
              {products.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-gray-100 p-2.5 transition hover:border-purple-200 hover:bg-purple-50/40"
                >
                  <img
                    src={p.images?.[0] || "/placeholder.png"}
                    alt={p.name}
                    className="h-14 w-12 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#24123f]">
                      {p.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {p.category} · {p.gender} · Stock: {p.stock}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-purple-700">
                    ${(p.priceCents / 100).toFixed(2)}
                  </span>
                </Link>
              ))}
              {products.length === 0 && (
                <p className="py-10 text-center text-sm text-gray-400">
                  No products found yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}