import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#170D2B] text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div className="lg:col-span-2">
          <Link href="/" className="text-3xl font-black">
            Dress<span className="text-pink-400">Point.</span>
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-7 text-purple-100/60">
            Discover your own fashion identity. Explore beautiful collections and find your perfect
            look with the power of AI.
          </p>

          {/* Social Links */}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="rounded-full bg-white/10 px-4 py-3 text-sm transition hover:bg-pink-500"
            >
              Instagram
            </a>

            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="rounded-full bg-white/10 px-4 py-3 text-sm transition hover:bg-pink-500"
            >
              Facebook
            </a>

            <a
              href="mailto:hello@dresspoint.example"
              aria-label="Email"
              className="rounded-full bg-white/10 px-4 py-3 text-sm transition hover:bg-pink-500"
            >
              Email
            </a>
          </div>
        </div>

        {/* Explore */}
        <div>
          <h3 className="font-bold">Explore</h3>

          <div className="mt-5 flex flex-col gap-4 text-sm text-purple-100/60">
            <Link href="/collection" className="hover:text-pink-400">
              Collections
            </Link>

            <Link href="/#categories" className="hover:text-pink-400">
              Categories
            </Link>

            <Link href="/style-ai" className="hover:text-pink-400">
              StyleAI
            </Link>

            <Link href="/visual-search" className="hover:text-pink-400">
              Visual Search
            </Link>
          </div>
        </div>

        {/* Discover */}
        <div>
          <h3 className="font-bold">Discover</h3>

          <div className="mt-5 flex flex-col gap-4 text-sm text-purple-100/60">
            <Link href="/virtual-try-on" className="hover:text-pink-400">
              Virtual Try-On
            </Link>

            <Link href="/cart" className="hover:text-pink-400">
              Shopping Cart
            </Link>

            <a href="mailto:hello@dresspoint.example" className="hover:text-pink-400">
              Contact Us ↗
            </a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10 px-6 py-6 text-center text-xs text-purple-100/50">
        © 2026 DressPoint. All rights reserved.
        <p className="mt-2">Designed with love for fashion lovers. ✨</p>
      </div>
    </footer>
  );
}
