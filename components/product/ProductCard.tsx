"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import type { ProductDTO } from "@/lib/catalog";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useToastStore } from "@/store/useToastStore";

type ProductCardProps = {
  product: ProductDTO;
  matchScore?: number;
  showTryOn?: boolean;
};

export default function ProductCard({
  product,
  matchScore,
  showTryOn = false,
}: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) => s.productIds.includes(product.id));
  const showToast = useToastStore((s) => s.showToast);

  const primaryImage =
    product.images[0] || "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=800";

  const handleAddToBag = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      priceCents: product.priceCents,
      image: primaryImage,
      color: product.colors[0] ?? "default",
      size: product.sizes[0] ?? "M",
      quantity: 1,
    });
    showToast(`${product.name} added to your bag!`);
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    showToast(added ? `${product.name} saved to wishlist!` : "Removed from wishlist", "info");
  };

  const productHref = `/product/${product.slug}`;

  return (
    <article className="group min-w-0">
      <div className="relative overflow-hidden rounded-2xl bg-[#F8F5FC] dark:bg-white/5">
        <Link href={productHref} className="relative block h-[230px] w-full md:h-[320px]">
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        </Link>

        {typeof matchScore === "number" ? (
          <span className="absolute left-3 top-3 rounded-full bg-purple-600 px-3 py-1.5 text-[10px] font-bold tracking-wider text-white shadow-sm">
            {matchScore}% MATCH
          </span>
        ) : product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[9px] font-bold tracking-wider text-purple-700 shadow-sm">
            {product.badge}
          </span>
        ) : null}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className="absolute right-3 top-3 rounded-full bg-white p-2.5 text-gray-600 shadow-sm transition hover:scale-110 hover:text-pink-500"
        >
          <Heart
            size={17}
            className={isWishlisted ? "fill-pink-500 text-pink-500" : ""}
          />
        </button>

        {showTryOn ? (
          <div className="absolute bottom-3 left-3 right-3 grid grid-cols-2 gap-2">
            <Link
              href={`/virtual-try-on?product=${product.id}`}
              className="rounded-xl bg-white/95 py-2.5 text-center text-xs font-bold text-purple-800 shadow-lg transition hover:bg-purple-50"
            >
              Try On
            </Link>
            <button
              type="button"
              onClick={handleAddToBag}
              className="flex items-center justify-center gap-1 rounded-xl bg-[#111729] py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-purple-700"
            >
              <ShoppingBag size={13} /> Add
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAddToBag}
            className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 rounded-xl bg-white/95 py-3 text-xs font-bold text-purple-800 shadow-lg transition hover:bg-purple-700 hover:text-white"
          >
            <ShoppingBag size={15} />
            Add to Bag
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-1">
        <p className="truncate text-[10px] text-gray-400 md:text-xs">{product.category}</p>

        <span className="flex shrink-0 items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          <Star size={12} className="fill-yellow-400 text-yellow-400" />
          {product.rating.toFixed(1)}
        </span>
      </div>

      <Link href={productHref}>
        <h3 className="mt-1.5 truncate text-sm font-bold transition hover:text-purple-700 md:text-base dark:text-white">
          {product.name}
        </h3>
      </Link>

      <div className="mt-1.5 flex items-center gap-2">
        <span className="text-sm font-black text-purple-800 dark:text-purple-300">
          ${product.price.toFixed(2)}
        </span>

        {product.oldPrice && (
          <span className="text-xs text-gray-400 line-through">
            ${product.oldPrice.toFixed(2)}
          </span>
        )}
      </div>
    </article>
  );
}
