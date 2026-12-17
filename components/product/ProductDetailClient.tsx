"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  Sparkles,
  Star,
  Check,
  ChevronRight,
  Truck,
  RotateCcw,
} from "lucide-react";
import type { ProductDTO, ReviewDTO } from "@/lib/catalog";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useToastStore } from "@/store/useToastStore";
import ProductCard from "@/components/product/ProductCard";

type ProductDetailClientProps = {
  product: ProductDTO;
  reviews: ReviewDTO[];
  completeLook: ProductDTO[];
};

export default function ProductDetailClient({
  product,
  reviews,
  completeLook,
}: ProductDetailClientProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? "");

  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) => s.has(product.id));
  const showToast = useToastStore((s) => s.showToast);

  const images =
    product.images.length > 0
      ? product.images
      : ["https://placehold.co/800x1000/f3e8ff/581c87?text=DressPoint"];

  const handleAddToCart = () => {
    if (product.sizes.length > 0 && !selectedSize) {
      showToast("Please select a size first.");
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      priceCents: product.priceCents,
      image: images[0],
      size: selectedSize || "One Size",
      color: selectedColor || "Default",
      quantity: 1,
    });
    showToast(`${product.name} added to your bag!`);
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product.id);
    showToast(
      isWishlisted ? "Removed from wishlist." : "Saved to your wishlist!"
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs text-gray-500">
        <Link href="/" className="hover:text-purple-700">
          Home
        </Link>
        <ChevronRight size={14} />
        <Link href={`/collection/${product.gender}`} className="capitalize hover:text-purple-700">
          {product.gender}
        </Link>
        <ChevronRight size={14} />
        <span className="truncate font-medium text-[#24123f]">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
            {product.badge && (
              <span className="absolute left-4 top-4 z-10 rounded-full bg-[#24123f] px-3 py-1 text-[10px] font-bold tracking-wider text-white">
                {product.badge}
              </span>
            )}
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square overflow-hidden rounded-2xl border-2 transition ${
                    selectedImage === idx
                      ? "border-purple-600 ring-2 ring-purple-200"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-purple-700">
              {product.category}
            </span>
            <div className="flex items-center gap-1 text-sm font-semibold text-[#24123f]">
              <Star size={16} className="fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-xs font-normal text-gray-400">
                ({product.reviewCount} reviews)
              </span>
            </div>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-black text-[#24123f] md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-[#24123f]">
              ${product.price.toFixed(2)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-base text-gray-400 line-through">
                ${product.oldPrice.toFixed(2)}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-gray-600">
            {product.description}
          </p>

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="mt-7">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#24123f]">
                Color: <span className="font-normal capitalize text-gray-500">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold capitalize transition ${
                      selectedColor === color
                        ? "border-purple-600 bg-purple-600 text-white"
                        : "border-gray-200 bg-white text-gray-700 hover:border-purple-300"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {product.sizes.length > 0 && (
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#24123f]">
                Size: <span className="font-normal text-gray-500">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[52px] rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                      selectedSize === size
                        ? "border-purple-700 bg-[#24123f] text-white"
                        : "border-gray-200 bg-white text-[#24123f] hover:border-purple-400"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock Indicator */}
          <div className="mt-6 flex items-center gap-2 text-xs font-medium">
            {product.stock > 0 ? (
              <>
                <Check size={14} className="text-emerald-600" />
                <span className="text-emerald-700">
                  In stock ({product.stock} available)
                </span>
              </>
            ) : (
              <span className="text-red-600">Out of stock</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={product.stock === 0}
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 to-pink-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 disabled:opacity-50"
            >
              <ShoppingBag size={18} />
              Add to Bag
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label="Toggle wishlist"
              className={`flex items-center justify-center gap-2 rounded-2xl border px-5 py-4 text-sm font-bold transition ${
                isWishlisted
                  ? "border-pink-500 bg-pink-50 text-pink-600"
                  : "border-gray-200 bg-white text-[#24123f] hover:border-purple-300"
              }`}
            >
              <Heart size={18} className={isWishlisted ? "fill-pink-600" : ""} />
            </button>
          </div>

          {/* Virtual Try-On CTA */}
          <Link
            href={`/visual-try-on?product=${encodeURIComponent(product.id)}`}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-purple-200 bg-purple-50 py-3.5 text-sm font-bold text-purple-800 transition hover:bg-purple-100"
          >
            <Sparkles size={16} />
            Try On Virtually with AI
          </Link>

          {/* Perks */}
          <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-purple-100 bg-white p-4 text-xs text-gray-600">
            <div className="flex items-center gap-2.5">
              <Truck size={18} className="text-purple-600" />
              <span>Free delivery over $75</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw size={18} className="text-purple-600" />
              <span>30-day easy returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 border-t border-purple-100 pt-14">
        <h2 className="font-serif text-2xl font-black text-[#24123f]">
          Customer Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">
            No reviews yet for this piece. Be the first to share your thoughts!
          </p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-[#24123f]">
                    {review.authorName}
                  </p>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className={
                          i < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-200"
                        }
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-sm text-gray-600">{review.comment}</p>
                <p className="mt-3 text-[11px] text-gray-400">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Complete the Look */}
      {completeLook.length > 0 && (
        <section className="mt-20 border-t border-purple-100 pt-14">
          <h2 className="mb-6 font-serif text-2xl font-black text-[#24123f]">
            Complete the Look
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {completeLook.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}