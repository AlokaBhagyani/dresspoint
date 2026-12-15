"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Heart, ShoppingBag, Menu, X, Sparkles, User } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useAuth } from "@/components/providers/AppProviders";

type HeaderProps = {
  cartCount?: number;
  wishlistCount?: number;
  search?: string;
  onSearch?: (value: string) => void;
};

export default function Header({
  cartCount,
  wishlistCount,
  search,
  onSearch,
}: HeaderProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");

  const storeCartCount = useCartStore((s) =>
    s.items.filter((i) => !i.savedForLater).reduce((sum, i) => sum + i.quantity, 0)
  );
  const storeWishlistCount = useWishlistStore((s) => s.productIds.length);

  const effectiveCartCount = typeof cartCount === "number" ? cartCount : storeCartCount;
  const effectiveWishlistCount =
    typeof wishlistCount === "number" ? wishlistCount : storeWishlistCount;
  const searchValue = search ?? localSearch;

  const handleSearchChange = (value: string) => {
    if (onSearch) {
      onSearch(value);
    } else {
      setLocalSearch(value);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSearch && searchValue.trim()) {
      router.push(`/collection?search=${encodeURIComponent(searchValue.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-purple-100/70 bg-white/95 backdrop-blur-xl dark:border-purple-900/40 dark:bg-[#0d0a16]/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
        <Link href="/" className="shrink-0">
          <span className="text-2xl font-black tracking-tight text-purple-950 dark:text-white">
            Dress<span className="text-pink-500">Point.</span>
          </span>
          <span className="block text-[9px] font-semibold tracking-[0.3em] text-gray-400">
            YOUR STYLE DESTINATION
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 text-sm font-medium text-gray-600 lg:flex dark:text-gray-300"
        >
          <Link href="/" className="transition hover:text-purple-700">
            Home
          </Link>
          <Link href="/collection" className="transition hover:text-purple-600">
            Collections
          </Link>
          <Link href="/categories" className="transition hover:text-purple-600">
            Categories
          </Link>
          <Link
            href="/style-ai"
            className="flex items-center gap-1 transition hover:text-purple-600"
          >
            <Sparkles size={15} className="text-purple-600" /> StyleAI
          </Link>
          <Link href="/visual-search" className="transition hover:text-purple-600">
            Visual Search
          </Link>
          <Link href="/virtual-try-on" className="transition hover:text-purple-600">
            Try-On
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center rounded-full border border-gray-200 bg-gray-50 px-3 py-2 dark:border-purple-900/60 dark:bg-white/5"
          >
            <Search size={16} className="text-gray-400" />
            <input
              value={searchValue}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search styles..."
              aria-label="Search styles"
              className="w-28 bg-transparent pl-2 text-xs outline-none placeholder:text-gray-400 focus:w-40"
            />
          </form>

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative p-2 text-gray-600 hover:text-purple-700 dark:text-gray-300"
          >
            <ShoppingBag size={20} />
            {effectiveCartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-purple-700 px-1 text-[9px] font-bold text-white">
                {effectiveCartCount}
              </span>
            )}
          </Link>

          <Link
            href="/collection?gender=ai-picks"
            aria-label="Wishlist items"
            title="Wishlist"
            className="relative p-2 text-gray-600 hover:text-pink-500 dark:text-gray-300"
          >
            <Heart size={20} />
            {effectiveWishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[9px] font-bold text-white">
                {effectiveWishlistCount}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/profile" : "/login"}
            aria-label={user ? "Profile" : "Sign in"}
            className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50/70 px-3.5 py-2 text-xs font-bold text-purple-800 transition hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-200"
          >
            <User size={14} />
            {user ? "Profile" : "Sign In"}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-gray-700 hover:bg-purple-50 lg:hidden dark:text-gray-200"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-4 border-t border-purple-100 bg-white px-6 py-6 text-sm font-medium text-gray-700 lg:hidden dark:border-purple-900/40 dark:bg-[#0d0a16] dark:text-gray-200"
        >
          <Link onClick={() => setMenuOpen(false)} href="/">
            Home
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/collection">
            Collections
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/categories">
            Categories
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/style-ai">
            StyleAI
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/visual-search">
            Visual Search
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/virtual-try-on">
            Virtual Try-On
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/cart">
            Shopping Cart ({effectiveCartCount})
          </Link>
          <Link onClick={() => setMenuOpen(false)} href={user ? "/profile" : "/login"}>
            {user ? "My Profile" : "Sign In / Sign Up"}
          </Link>
          <form
            onSubmit={(e) => {
              handleSearchSubmit(e);
              setMenuOpen(false);
            }}
            className="flex items-center rounded-lg border border-gray-200 px-3 py-2 dark:border-purple-900/60"
          >
            <Search size={17} />
            <input
              value={searchValue}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search styles..."
              aria-label="Search styles mobile"
              className="ml-2 w-full bg-transparent outline-none"
            />
          </form>
        </nav>
      )}
    </header>
  );
}
