"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Package, Ruler, Save, Shield, User } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { useToastStore } from "@/store/useToastStore";
import type { SavedSizes } from "@/db/schema";

type ProfileClientProps = {
  initialProfile: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    savedSizes: SavedSizes;
  };
  orderCount: number;
};

export default function ProfileClient({ initialProfile, orderCount }: ProfileClientProps) {
  const router = useRouter();
  const { signOut } = useAuth();
  const showToast = useToastStore((s) => s.showToast);

  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [savedSizes, setSavedSizes] = useState<SavedSizes>(initialProfile.savedSizes ?? {});
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, savedSizes }),
      });
      if (!res.ok) {
        throw new Error("Failed to save");
      }
      showToast("Profile & saved sizes updated!");
      router.refresh();
    } catch {
      showToast("Could not update profile. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    showToast("Signed out", "info");
    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-purple-100 bg-white p-7 shadow-xl shadow-purple-100/30">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-pink-500 text-white">
            <User size={24} />
          </div>
          <div>
            <p className="text-xs font-bold tracking-widest text-purple-600">YOUR ACCOUNT</p>
            <h1 className="font-serif text-3xl font-black text-[#24123f]">
              {fullName || "DressPoint Member"}
            </h1>
            <p className="text-sm text-gray-500">{initialProfile.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {initialProfile.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2.5 text-xs font-bold text-purple-800 hover:bg-purple-100"
            >
              <Shield size={15} /> Admin Panel
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-700 hover:border-red-300 hover:text-red-600"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-3xl border border-purple-100 bg-white p-7 shadow-xl shadow-purple-100/30 md:col-span-2"
        >
          <div className="flex items-center gap-2">
            <Ruler size={18} className="text-purple-600" />
            <h2 className="text-xl font-bold text-[#24123f]">Personal Details &amp; Saved Sizes</h2>
          </div>

          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-xs font-bold text-[#24123f]">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {(
              [
                { key: "top", label: "Top Size", options: ["", "XS", "S", "M", "L", "XL"] },
                { key: "bottom", label: "Bottom Size", options: ["", "XS", "S", "M", "L", "XL", "30", "32", "34", "36"] },
                { key: "dress", label: "Dress Size", options: ["", "XS", "S", "M", "L", "XL"] },
                { key: "shoe", label: "Shoe Size (EU)", options: ["", "36", "37", "38", "39", "40", "41", "42", "43", "44"] },
              ] as const
            ).map(({ key, label, options }) => (
              <div key={key}>
                <label htmlFor={`size-${key}`} className="mb-1.5 block text-xs font-bold text-[#24123f]">
                  {label}
                </label>
                <select
                  id={`size-${key}`}
                  value={savedSizes[key] ?? ""}
                  onChange={(e) =>
                    setSavedSizes((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-purple-500"
                >
                  {options.map((opt) => (
                    <option key={opt || "none"} value={opt}>
                      {opt || "Not set"}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#111729] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-purple-700 disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Preferences"}
          </button>
        </form>

        <div className="space-y-4">
          <div className="rounded-3xl border border-purple-100 bg-white p-6 shadow-xl shadow-purple-100/30">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <Package size={18} />
            </div>
            <h3 className="text-lg font-bold text-[#24123f]">Order History</h3>
            <p className="mt-1 text-sm text-gray-500">
              You have placed <strong className="text-purple-700">{orderCount}</strong> order
              {orderCount === 1 ? "" : "s"}.
            </p>
            <Link
              href="/orders"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-purple-50 py-3 text-xs font-bold text-purple-800 hover:bg-purple-100"
            >
              View Orders →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
