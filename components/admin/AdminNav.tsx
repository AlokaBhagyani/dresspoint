"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Package, ShoppingBag, LogOut, Sparkles } from "lucide-react";

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navItem = (href: string, label: string, Icon: React.ElementType) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
          active
            ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-sm"
            : "text-gray-600 hover:bg-purple-50 hover:text-purple-700"
        }`}
      >
        <Icon size={16} />
        {label}
      </Link>
    );
  };

  return (
    <header className="border-b border-purple-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 text-white">
            <Sparkles size={18} />
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-widest text-purple-600">
              DRESSPOINT
            </p>
            <p className="text-sm font-black leading-none text-[#24123f]">
              Admin Panel
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          {navItem("/admin/products", "Products", Package)}
          {navItem("/admin/orders", "Orders", ShoppingBag)}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-semibold text-gray-500 hover:text-purple-700"
          >
            View Store →
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}