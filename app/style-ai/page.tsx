"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { DEMO_PRODUCTS, type DemoProduct } from "@/lib/demo-catalog";
import { Sparkles, SendHorizontal, Heart, Star, Camera, Shirt, Layers } from "lucide-react";

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
  products?: DemoProduct[];
};

const OCCASION_WORDS: Record<string, string[]> = {
  wedding: ["wedding"],
  beach: ["beach"],
  office: ["office", "work", "interview"],
  party: ["party", "club", "night out"],
  date: ["date"],
  summer: ["summer"],
  casual: ["casual", "everyday", "daily"],
};
const COLOR_WORDS = ["black", "white", "pink", "blue", "beige", "green", "purple", "ivory"];

const QUICK_REPLIES = [
  "Casual summer outfit under $50",
  "Wedding guest dress",
  "Office look in beige",
  "Date night outfit",
];

function getReply(input: string): { text: string; products: DemoProduct[] } {
  const q = input.toLowerCase();

  const budgetMatch =
    q.match(/(?:under|below|less than|within|max)\s*\$?\s*(\d+)/) || q.match(/\$\s*(\d+)/);
  const budget = budgetMatch ? Number(budgetMatch[1]) : null;

  const occasions = Object.keys(OCCASION_WORDS).filter((k) =>
    OCCASION_WORDS[k].some((w) => q.includes(w))
  );
  const colors = COLOR_WORDS.filter((c) => q.includes(c));

  const scored = DEMO_PRODUCTS.filter((p) => (budget ? p.price <= budget : true))
    .map((p) => {
      let score = p.rating / 10;
      occasions.forEach((o) => {
        if (p.occasions.includes(o)) score += 2;
      });
      colors.forEach((c) => {
        if (p.colors.includes(c)) score += 2;
      });
      return { p, score };
    })
    .sort((a, b) => b.score - a.score);

  const hasPrefs = occasions.length > 0 || colors.length > 0;
  const top = scored
    .filter((s) => (hasPrefs ? s.score >= 2 : true))
    .slice(0, 3)
    .map((s) => s.p);

  if (top.length === 0) {
    return {
      text: "I couldn't find an exact match. Try a higher budget, or tell me the occasion and a color you like.",
      products: [],
    };
  }

  const bits = [
    occasions.length ? `a ${occasions.join(" / ")} look` : "a great outfit",
    colors.length ? `in ${colors.join(" / ")}` : "",
    budget ? `under $${budget}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    text: `Great choice! For ${bits}, here are my top picks from the DressPoint collection:`,
    products: top,
  };
}

export default function StyleAIPage() {
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<string[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      text: "Hi, I'm StyleAI! Tell me about the outfit you're looking for. I can help you choose something based on your occasion, style, color or budget.",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing]);

  const toggleWishlist = (id: string) =>
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const addToBag = (id: string) => setCart((c) => (c.includes(id) ? c : [...c, id]));

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean || typing) return;

    setMessages((m) => [...m, { id: nextId.current++, role: "user", text: clean }]);
    setInput("");
    setTyping(true);

    const reply = getReply(clean);
    const id = nextId.current++;

    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { id, role: "assistant", text: "" }]);

      const words = reply.text.split(" ");
      let i = 0;
      const timer = setInterval(() => {
        i++;
        const partial = words.slice(0, i).join(" ");
        setMessages((m) =>
          m.map((msg) =>
            msg.id === id
              ? { ...msg, text: partial, products: i >= words.length ? reply.products : undefined }
              : msg
          )
        );
        if (i >= words.length) clearInterval(timer);
      }, 40);
    }, 900);
  };

  return (
    <main className="min-h-screen bg-[#faf7ff]">
      <Header
        cartCount={cart.length}
        wishlistCount={wishlist.length}
        search={search}
        onSearch={setSearch}
      />

      <section className="px-4 py-14 md:px-6">
        <div className="mx-auto max-w-3xl">
          {/* Hero */}
          <div className="mb-10 text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-gradient-to-br from-purple-600 to-pink-500" />
            <p className="mb-3 text-xs font-bold tracking-widest text-purple-600">
              YOUR PERSONAL AI STYLIST
            </p>
            <h1 className="text-4xl font-black text-[#24123f] md:text-5xl">
              Meet{" "}
              <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
                StyleAI.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm text-gray-500">
              Tell me what you&apos;re looking for and I&apos;ll help you discover outfits that
              match your style, occasion and budget.
            </p>
          </div>

          {/* Chat window */}
          <div className="overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-xl shadow-purple-100/40">
            <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-pink-500 text-white">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#24123f]">StyleAI</p>
                <p className="flex items-center gap-1 text-xs text-green-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Online
                </p>
              </div>
            </div>

            <div className="flex h-[520px] flex-col gap-5 overflow-y-auto bg-white px-5 py-6">
              {messages.map((m) => (
                <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex gap-3"}>
                  {m.role === "assistant" && (
                    <div className="mt-1 h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-purple-600 to-pink-500" />
                  )}
                  <div className={m.role === "user" ? "max-w-[80%]" : "max-w-full"}>
                    {m.text && (
                      <div
                        className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                          m.role === "user"
                            ? "bg-[#111729] text-white"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {m.text}
                      </div>
                    )}

                    {m.products && m.products.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {m.products.map((p) => (
                          <div
                            key={p.id}
                            className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"
                          >
                            <div className="relative aspect-[3/4] bg-purple-50">
                              <Image
                                src={p.image}
                                alt={p.name}
                                fill
                                sizes="(max-width: 640px) 100vw, 220px"
                                className="object-cover"
                              />
                              <span className="absolute left-2 top-2 rounded-full bg-purple-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                AI MATCH
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleWishlist(p.id)}
                                aria-label="Add to wishlist"
                                className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow"
                              >
                                <Heart
                                  size={14}
                                  className={
                                    wishlist.includes(p.id)
                                      ? "fill-pink-500 text-pink-500"
                                      : "text-gray-500"
                                  }
                                />
                              </button>
                            </div>
                            <div className="p-3">
                              <p className="text-[10px] text-gray-400">{p.category}</p>
                              <p className="text-sm font-bold text-[#24123f]">{p.name}</p>
                              <div className="mt-1 flex items-center justify-between">
                                <span className="text-sm font-bold">${p.price.toFixed(2)}</span>
                                <span className="flex items-center gap-1 text-xs text-gray-500">
                                  <Star size={11} className="fill-amber-400 text-amber-400" />
                                  {p.rating}
                                </span>
                              </div>
                              <div className="mt-3 grid grid-cols-2 gap-2">
                                <Link
                                  href={`/virtual-try-on?product=${p.id}`}
                                  className="rounded-lg bg-purple-50 py-2 text-center text-xs font-semibold text-purple-700 hover:bg-purple-100"
                                >
                                  Try On
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => addToBag(p.id)}
                                  className="rounded-lg bg-[#111729] py-2 text-xs font-semibold text-white hover:bg-purple-700"
                                >
                                  {cart.includes(p.id) ? "Added ✓" : "Add to Bag"}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex gap-3">
                  <div className="mt-1 h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-purple-600 to-pink-500" />
                  <div className="flex items-center gap-1 rounded-2xl bg-gray-100 px-4 py-3">
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick replies + input */}
            <div className="border-t border-gray-100 px-5 py-4">
              <div className="mb-3 flex flex-wrap gap-2">
                {QUICK_REPLIES.map((q) => (
                  <button
                    type="button"
                    key={q}
                    onClick={() => send(q)}
                    disabled={typing}
                    className="rounded-full border border-gray-200 px-3 py-1.5 text-xs text-gray-600 transition hover:border-purple-400 hover:text-purple-700 disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex items-center gap-2 rounded-2xl border border-gray-200 px-3 py-2 focus-within:border-purple-400"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask StyleAI about your style..."
                  aria-label="Ask StyleAI about your style"
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Send"
                  className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 p-2.5 text-white transition hover:opacity-90 disabled:opacity-40"
                >
                  <SendHorizontal size={16} />
                </button>
              </form>
            </div>
          </div>

          {/* Feature cards */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Camera,
                title: "Visual Search",
                text: "Upload an image and discover similar fashion items.",
                href: "/visual-search",
              },
              {
                icon: Shirt,
                title: "Virtual Try-On",
                text: "Preview selected outfits before making a purchase.",
                href: "/virtual-try-on",
              },
              {
                icon: Layers,
                title: "Curated Collections",
                text: "Explore complete looks with shoes and accessories.",
                href: "/collection",
              },
            ].map(({ icon: Icon, title, text, href }) => (
              <Link
                key={title}
                href={href}
                className="rounded-2xl border border-purple-100 bg-white p-5 text-center transition hover:-translate-y-1 hover:shadow-lg hover:shadow-purple-100"
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                  <Icon size={18} />
                </div>
                <p className="text-sm font-bold text-[#24123f]">{title}</p>
                <p className="mt-1 text-xs text-gray-500">{text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
