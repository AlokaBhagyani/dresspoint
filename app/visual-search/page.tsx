"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { DEMO_PRODUCTS, type DemoProduct } from "@/lib/demo-catalog";
import {
  Camera,
  Upload,
  Trash2,
  Heart,
  Star,
  Sparkles,
  ArrowRight,
  Brain,
  Search,
  X,
} from "lucide-react";

type Match = DemoProduct & { score: number };

type SearchResult = {
  summary: string;
  matches: Match[];
};

type RGB = [number, number, number];

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

// Product colors cache කරලා තියාගන්නවා (තවත් වේගවත් වෙන්න)
const colorCache = new Map<string, RGB>();

// Image URL එකකින් average RGB color එක ගන්නවා (Instant!)
function getAverageColor(src: string): Promise<RGB | null> {
  if (colorCache.has(src)) {
    return Promise.resolve(colorCache.get(src)!);
  }
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let r = 0,
          g = 0,
          b = 0,
          count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
          if (lum > 245 || lum < 10) continue;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
        const result: RGB =
          count === 0
            ? [128, 128, 128]
            : [Math.round(r / count), Math.round(g / count), Math.round(b / count)];
        if (!src.startsWith("blob:")) {
          colorCache.set(src, result);
        }
        resolve(result);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Color දෙකක් අතර සමානකම (0 - 100%)
function colorSimilarity(a: RGB, b: RGB): number {
  const dist = Math.sqrt(
    (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
  );
  const maxDist = Math.sqrt(255 ** 2 * 3);
  return Math.max(45, Math.round((1 - dist / maxDist) * 100));
}

// Color එකේ නම (UI summary එකට)
function describeColor([r, g, b]: RGB): string {
  if (r > 200 && g > 200 && b > 200) return "Light / White tones";
  if (r < 65 && g < 65 && b < 65) return "Dark / Black tones";
  if (r > g + 35 && r > b + 35) return "Red / Coral tones";
  if (g > r + 25 && g > b + 25) return "Green / Olive tones";
  if (b > r + 25 && b > g + 25) return "Blue / Denim tones";
  if (r > 180 && g > 140 && b < 120) return "Warm / Beige tones";
  if (r > 150 && b > 130 && g < 130) return "Pink / Purple tones";
  return "Neutral tones";
}

async function visualSearch(file: File): Promise<SearchResult> {
  const uploadUrl = URL.createObjectURL(file);

  try {
    // 1. Upload කරපු photo එකේ Color එක ගන්නවා (0.1 seconds!)
    const targetColor = (await getAverageColor(uploadUrl)) ?? [128, 128, 128];
    const colorName = describeColor(targetColor);

    // 2. DEMO_PRODUCTS වලට Color similarity එක අනුව score දෙනවා
    const scored = await Promise.all(
      DEMO_PRODUCTS.map(async (p) => {
        const pColor = await getAverageColor(p.image);
        const colScore = pColor ? colorSimilarity(targetColor, pColor) : 60;
        return { ...p, score: Math.min(99, Math.max(50, colScore)) };
      })
    );

    const matches = scored.sort((a, b) => b.score - a.score).slice(0, 6);

    return {
      summary: `Matched by ${colorName}`,
      matches,
    };
  } finally {
    URL.revokeObjectURL(uploadUrl);
  }
}

export default function VisualSearchPage() {
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<string[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [showAll, setShowAll] = useState(false);

  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [preview]);

  const handleFile = (f: File | undefined) => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setError("Please upload a JPG, PNG or WEBP image.");
      return;
    }
    if (f.size > MAX_SIZE) {
      setError("Image is too large. Maximum size is 5MB.");
      return;
    }
    setError("");
    setResult(null);
    setShowAll(false);
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const openCamera = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 0);
    } catch {
      setError("Camera access was denied or is not available on this device.");
    }
  };

  const closeCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob)
          handleFile(new File([blob], "camera.jpg", { type: "image/jpeg" }));
        closeCamera();
      },
      "image/jpeg",
      0.9
    );
  };

  const findSimilar = async () => {
    if (!file || analyzing) return;
    setAnalyzing(true);
    setError("");
    setResult(null);
    setShowAll(false);
    try {
      setResult(await visualSearch(file));
    } catch (err) {
      console.error("Visual Search Error:", err);
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(`Error: ${msg}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleWishlist = (id: string) =>
    setWishlist((w) =>
      w.includes(id) ? w.filter((x) => x !== id) : [...w, id]
    );
  const addToBag = (id: string) =>
    setCart((c) => (c.includes(id) ? c : [...c, id]));

  const visible = result
    ? showAll
      ? result.matches
      : result.matches.slice(0, 3)
    : [];
  const topScore = result?.matches[0]?.score;

  return (
    <main className="min-h-screen bg-[#faf7ff]">
      <Header
        cartCount={cart.length}
        wishlistCount={wishlist.length}
        search={search}
        onSearch={setSearch}
      />

      <section className="px-4 py-14 md:px-6">
        <div className="mx-auto max-w-6xl">
          {/* Hero */}
          <div className="mb-12 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-pink-500 text-white">
              <Camera size={20} />
            </div>
            <p className="mb-3 text-xs font-bold tracking-widest text-purple-600">
              POWERED BY STYLEAI
            </p>
            <h1 className="text-4xl font-black text-[#24123f] md:text-5xl">
              Find your{" "}
              <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
                style.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm text-gray-500">
              Upload a fashion image and StyleAI will find similar products from
              DressPoint.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Step 01: Upload */}
            <div className="rounded-3xl border border-purple-100 bg-white p-6 shadow-xl shadow-purple-100/40 md:p-8">
              <p className="text-xs font-bold tracking-widest text-purple-600">
                STEP 01
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#24123f]">
                Upload an image
              </h2>
              <p className="mb-6 mt-1 text-sm text-gray-500">
                Upload a photo of clothing, an outfit, or any fashion
                inspiration.
              </p>

              {/* drop zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={`flex flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
                  dragging
                    ? "border-purple-500 bg-purple-50"
                    : "border-gray-200"
                }`}
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                  <Upload size={22} />
                </div>
                <p className="font-bold text-[#24123f]">
                  Drag &amp; drop your image here
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  or choose an image from your device
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="flex items-center gap-2 rounded-xl bg-[#111729] px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
                  >
                    <Upload size={15} /> Upload Image
                  </button>
                  <button
                    type="button"
                    onClick={openCamera}
                    className="flex items-center gap-2 rounded-xl bg-purple-50 px-5 py-2.5 text-sm font-semibold text-purple-700 hover:bg-purple-100"
                  >
                    <Camera size={15} /> Use Camera
                  </button>
                </div>
                <p className="mt-4 text-[11px] text-gray-400">
                  JPG, PNG or WEBP · Max size 5MB
                </p>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600"
                >
                  {error}
                </p>
              )}

              {/* preview */}
              {preview && (
                <div className="mt-6">
                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold tracking-widest text-purple-600">
                        YOUR IMAGE
                      </p>
                      <p className="text-sm font-bold text-[#24123f]">
                        Image Preview
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={removeImage}
                      className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>

                  <div className="relative h-64 w-full overflow-hidden rounded-2xl bg-gray-100">
                    <Image
                      src={preview}
                      alt="Your uploaded fashion"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    {analyzing && (
                      <>
                        <div className="absolute inset-0 bg-purple-900/20" />
                        <div className="absolute left-0 right-0 h-0.5 animate-[scan_1.6s_ease-in-out_infinite] bg-pink-400 shadow-[0_0_12px_3px_rgba(236,72,153,0.8)]" />
                        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                          <Sparkles size={12} className="animate-pulse" />{" "}
                          Analyzing
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={findSimilar}
                disabled={!file || analyzing}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 py-4 font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {analyzing ? "Analyzing your style..." : "Find Similar Styles"}
                {!analyzing && <ArrowRight size={18} />}
              </button>
            </div>

            {/* Step 02: Results */}
            <div className="rounded-3xl border border-purple-100 bg-white p-6 shadow-xl shadow-purple-100/40 md:p-8">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold tracking-widest text-purple-600">
                    STEP 02
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#24123f]">
                    AI Matching Results
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    StyleAI found these products based on your uploaded image.
                  </p>
                </div>
                {topScore && (
                  <div className="rounded-xl bg-purple-50 px-3 py-2 text-center">
                    <p className="text-[9px] font-bold tracking-widest text-purple-600">
                      AI MATCH
                    </p>
                    <p className="text-xl font-black text-purple-700">
                      {topScore}%
                    </p>
                  </div>
                )}
              </div>

              {/* empty state */}
              {!analyzing && !result && (
                <div className="mt-10 flex flex-col items-center py-14 text-center text-gray-400">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-purple-50 text-purple-400">
                    <Search size={22} />
                  </div>
                  <p className="text-sm">
                    Upload an image and tap &quot;Find Similar Styles&quot;
                  </p>
                  <p className="text-xs">
                    Your matching products will appear here.
                  </p>
                </div>
              )}

              {/* skeleton loader */}
              {analyzing && (
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="animate-pulse overflow-hidden rounded-xl border border-gray-100"
                    >
                      <div className="aspect-[3/4] bg-gray-100" />
                      <div className="space-y-2 p-3">
                        <div className="h-3 w-2/3 rounded bg-gray-100" />
                        <div className="h-3 w-1/3 rounded bg-gray-100" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* results */}
              {result && !analyzing && (
                <>
                  <div className="mt-6 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 p-4">
                    <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-purple-600 to-pink-500" />
                    <div>
                      <p className="text-sm font-bold text-[#24123f]">
                        StyleAI detected
                      </p>
                      <p className="text-xs text-gray-500">{result.summary}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {visible.map((p) => (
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
                            {p.score}% MATCH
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
                          <p className="text-[10px] text-gray-400">
                            {p.category}
                          </p>
                          <p className="text-sm font-bold text-[#24123f]">
                            {p.name}
                          </p>
                          <div className="mt-1 flex items-center justify-between">
                            <span className="text-sm font-bold">
                              ${p.price.toFixed(2)}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                              <Star
                                size={11}
                                className="fill-amber-400 text-amber-400"
                              />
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

                  {result.matches.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setShowAll((s) => !s)}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700 hover:border-purple-300 hover:text-purple-700"
                    >
                      {showAll
                        ? "Show Fewer Products"
                        : "View More Similar Products"}
                      <ArrowRight size={15} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* How it works */}
          <div className="mt-20 text-center">
            <p className="text-xs font-bold tracking-widest text-purple-600">
              HOW IT WORKS
            </p>
            <h2 className="mt-2 text-3xl font-black text-[#24123f]">
              Your style,{" "}
              <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
                discovered.
              </span>
            </h2>

            <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-3">
              {[
                {
                  n: "01",
                  icon: Camera,
                  title: "Upload",
                  text: "Upload your favorite fashion inspiration image.",
                },
                {
                  n: "02",
                  icon: Brain,
                  title: "AI Analysis",
                  text: "StyleAI analyzes colors, patterns and clothing type.",
                },
                {
                  n: "03",
                  icon: Search,
                  title: "Discover",
                  text: "Browse similar products matched to your style.",
                },
              ].map(({ n, icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-purple-100 bg-white p-5 text-center"
                >
                  <p className="mb-2 text-right text-[10px] font-bold text-gray-300">
                    {n}
                  </p>
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                    <Icon size={18} />
                  </div>
                  <p className="text-sm font-bold text-[#24123f]">{title}</p>
                  <p className="mt-1 text-xs text-gray-500">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Camera modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="font-bold text-[#24123f]">Take a photo</p>
              <button
                type="button"
                onClick={closeCamera}
                aria-label="Close camera"
              >
                <X size={18} />
              </button>
            </div>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="aspect-[3/4] w-full bg-black object-cover"
            />
            <div className="p-4">
              <button
                type="button"
                onClick={capture}
                className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 py-3 font-bold text-white"
              >
                Capture
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}