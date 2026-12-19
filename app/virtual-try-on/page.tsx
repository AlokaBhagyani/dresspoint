"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { DEMO_PRODUCTS } from "@/lib/demo-catalog";
import {
  Camera,
  Upload,
  X,
  Check,
  Sparkles,
  Shirt,
  User,
  Wand2,
  Download,
  RotateCcw,
} from "lucide-react";

type Category = "Dresses" | "Tops" | "Bottoms" | "Suits";

type Clothing = {
  id: string;
  name: string;
  category: Category;
  price: number;
  image: string;
};

type DbProduct = {
  id: string;
  name: string;
  category?: string;
  priceCents: number;
  images?: string[];
};

const CATEGORIES: Category[] = ["Dresses", "Tops", "Bottoms", "Suits"];

const FALLBACK_CLOTHES: Clothing[] = DEMO_PRODUCTS.filter(
  (p) => p.tryOnCategory
).map((p) => ({
  id: p.id,
  name: p.name,
  category: p.tryOnCategory as Category,
  price: p.price,
  image: p.image,
}));

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

async function generateTryOn(photo: File, clothing: Clothing): Promise<string> {
  const formData = new FormData();
  formData.append("photo", photo);
  formData.append("garmentUrl", clothing.image);
  formData.append("category", clothing.category);

  const res = await fetch("/api/try-on", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || !data.resultUrl) {
    throw new Error(data.error || "Try-on failed");
  }

  return data.resultUrl;
}

const STATUS_MESSAGES = [
  "StyleAI is preparing your outfit...",
  "Detecting body pose...",
  "Fitting the garment...",
  "Adding final details...",
];

function TryOnContent() {
  const params = useSearchParams();
  const initialProductId = params.get("product");

  const [search, setSearch] = useState("");
  const [cart] = useState<string[]>([]);
  const [wishlist] = useState<string[]>([]);

  const [clothes, setClothes] = useState<Clothing[]>(FALLBACK_CLOTHES);
  const [loadingClothes, setLoadingClothes] = useState(true);

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const [category, setCategory] = useState<Category>("Dresses");
  const [selected, setSelected] = useState<Clothing | null>(null);

  const [generating, setGenerating] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [slider, setSlider] = useState(50);

  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Real database products load කරගන්න
  useEffect(() => {
    let active = true;
    fetch("/api/admin/products")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.products) && data.products.length > 0) {
          const mapped: Clothing[] = (data.products as DbProduct[]).map((p) => {
            const matchedCat = CATEGORIES.includes(p.category as Category)
              ? (p.category as Category)
              : "Dresses";
            return {
              id: p.id,
              name: p.name,
              category: matchedCat,
              price: (p.priceCents ?? 0) / 100,
              image: p.images?.[0] || "/placeholder.png",
            };
          });
          setClothes(mapped);
        }
      })
      .catch(() => {
        // Error වුණොත් fallback demo products තියෙනවා
      })
      .finally(() => {
        if (active) setLoadingClothes(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // URL එකේ ?product=id එකක් ආවොත් auto-select කරන්න
  useEffect(() => {
    if (!initialProductId || clothes.length === 0) return;
    const match = clothes.find((c) => c.id === initialProductId);
    if (match) {
      setSelected(match);
      setCategory(match.category);
    }
  }, [initialProductId, clothes]);

  useEffect(() => {
    if (!generating) return;
    const t = setInterval(
      () => setStatusIndex((i) => (i + 1) % STATUS_MESSAGES.length),
      900
    );
    return () => clearInterval(t);
  }, [generating]);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [photoUrl]);

  const handleFile = (f: File | undefined) => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setError("Please upload a JPG, PNG or WEBP photo.");
      return;
    }
    if (f.size > MAX_SIZE) {
      setError("Photo is too large. Maximum size is 5MB.");
      return;
    }
    setError("");
    setResultUrl(null);
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhoto(f);
    setPhotoUrl(URL.createObjectURL(f));
  };

  const removePhoto = () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhoto(null);
    setPhotoUrl(null);
    setResultUrl(null);
    if (inputRef.current) inputRef.current.value = "";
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
        if (blob) handleFile(new File([blob], "camera.jpg", { type: "image/jpeg" }));
        closeCamera();
      },
      "image/jpeg",
      0.9
    );
  };

  const canGenerate = !!photo && !!selected && !generating;

  const generate = async () => {
    if (!photo || !selected || generating) return;
    setStatusIndex(0);
    setGenerating(true);
    setResultUrl(null);
    setError("");
    try {
      setResultUrl(await generateTryOn(photo, selected));
      setSlider(50);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate the preview. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  };

  const changeOutfit = () => {
    setResultUrl(null);
    setSelected(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const items = clothes.filter((c) => c.category === category);

  const hint = !photo
    ? "Step 1: upload your photo"
    : !selected
      ? "Step 2: choose an outfit"
      : "Ready! Generate your preview";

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
            <h1 className="font-serif text-4xl font-black text-[#24123f] md:text-6xl">
              Try it. Love it.
              <span className="block bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text italic text-transparent">
                Wear it.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm text-gray-500">
              Upload your photo and let StyleAI visualize how your favorite outfits look on you.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="mx-auto mb-6 max-w-xl rounded-lg bg-red-50 px-4 py-2 text-center text-sm text-red-600"
            >
              {error}
            </p>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            {/* 01 Upload */}
            <div className="rounded-3xl border border-purple-100 bg-white p-5 shadow-xl shadow-purple-100/40">
              <p className="text-[10px] font-bold text-gray-300">01</p>
              <h2 className="text-lg font-bold text-[#24123f]">Upload Your Photo</h2>
              <p className="mb-4 text-xs text-gray-500">Choose a clear, full-body photo</p>

              {!photoUrl ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    handleFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex flex-col items-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
                    dragging ? "border-purple-500 bg-purple-50" : "border-gray-200"
                  }`}
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                    <User size={20} />
                  </div>
                  <p className="text-sm font-bold text-[#24123f]">Upload your photo</p>
                  <p className="mt-1 text-[11px] text-gray-400">JPG, PNG or WEBP · Max 5MB</p>
                  <p className="text-[11px] text-gray-400">Recommended: full-body photo</p>

                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#111729] py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
                  >
                    <Upload size={14} /> Upload Photo
                  </button>
                  <button
                    type="button"
                    onClick={openCamera}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 hover:border-purple-300"
                  >
                    <Camera size={14} /> Use Camera
                  </button>
                </div>
              ) : (
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl">
                  <Image
                    src={photoUrl}
                    alt="Your uploaded photo"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-[10px] text-white">
                    YOUR PHOTO
                  </span>
                  <button
                    type="button"
                    onClick={removePhoto}
                    aria-label="Remove photo"
                    className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>

            {/* 02 AI Preview */}
            <div className="rounded-3xl border border-purple-100 bg-white p-5 shadow-xl shadow-purple-100/40">
              <p className="text-[10px] font-bold text-gray-300">02</p>
              <h2 className="text-lg font-bold text-[#24123f]">AI Preview</h2>
              <p className="mb-4 text-xs text-gray-500">See your selected outfit</p>

              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-purple-50">
                {resultUrl && photoUrl && !generating ? (
                  <>
                    <Image
                      src={resultUrl}
                      alt="AI try-on result"
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 350px"
                      className="object-cover"
                    />
                    <Image
                      src={photoUrl}
                      alt="Your original photo"
                      fill
                      unoptimized
                      className="object-cover"
                      style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}
                    />
                    <div
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                      style={{ left: `${slider}%` }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={slider}
                      onChange={(e) => setSlider(Number(e.target.value))}
                      aria-label="Before and after slider"
                      className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-white">
                      BEFORE
                    </span>
                    <span className="absolute right-2 top-2 rounded-full bg-purple-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      AI PREVIEW
                    </span>
                  </>
                ) : selected ? (
                  <>
                    <Image
                      src={selected.image}
                      alt={selected.name}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 350px"
                      className="object-cover"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-purple-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      SELECTED OUTFIT
                    </span>
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center text-gray-400">
                    <Shirt size={32} className="mb-2 text-purple-300" />
                    <p className="text-sm">Select an outfit to preview</p>
                  </div>
                )}

                {generating && (
                  <div className="absolute inset-0 flex items-end bg-purple-900/30 p-3">
                    <div className="absolute left-0 right-0 h-0.5 animate-[scan_1.6s_ease-in-out_infinite] bg-pink-400 shadow-[0_0_12px_3px_rgba(236,72,153,0.8)]" />
                    <div className="flex w-full items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-xs text-gray-700">
                      <Sparkles size={13} className="animate-pulse text-purple-600" />
                      {STATUS_MESSAGES[statusIndex]}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={generate}
                disabled={!canGenerate}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 py-3.5 font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                <Wand2 size={16} />
                {generating ? "Generating..." : "Generate AI Preview"}
              </button>
              <p className="mt-2 text-center text-[11px] text-gray-400">{hint}</p>

              {resultUrl && !generating && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <a
                    href={resultUrl}
                    download="dresspoint-tryon.jpg"
                    className="flex items-center justify-center gap-1 rounded-xl border border-gray-200 py-2 text-xs font-semibold text-gray-700 hover:border-purple-300"
                  >
                    <Download size={13} /> Save
                  </a>
                  <button
                    type="button"
                    onClick={generate}
                    className="flex items-center justify-center gap-1 rounded-xl border border-gray-200 py-2 text-xs font-semibold text-gray-700 hover:border-purple-300"
                  >
                    <RotateCcw size={13} /> Regenerate
                  </button>
                </div>
              )}
            </div>

            {/* 03 Select Clothing */}
            <div className="rounded-3xl border border-purple-100 bg-white p-5 shadow-xl shadow-purple-100/40">
              <p className="text-[10px] font-bold text-gray-300">03</p>
              <h2 className="text-lg font-bold text-[#24123f]">Select Clothing</h2>
              <p className="mb-4 text-xs text-gray-500">
                {loadingClothes ? "Loading outfits..." : "Choose an outfit to try"}
              </p>

              <div className="mb-4 flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      category === c
                        ? "bg-[#111729] text-white"
                        : "border border-gray-200 text-gray-600 hover:border-purple-300"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto pr-1">
                {items.map((c) => {
                  const active = selected?.id === c.id;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => {
                        setSelected(c);
                        setResultUrl(null);
                      }}
                      className={`overflow-hidden rounded-xl border-2 text-left transition ${
                        active ? "border-purple-600" : "border-transparent hover:border-purple-200"
                      }`}
                    >
                      <div className="relative aspect-[3/4] bg-purple-50">
                        <Image
                          src={c.image}
                          alt={c.name}
                          fill
                          unoptimized
                          sizes="(max-width: 1024px) 50vw, 180px"
                          className="object-cover"
                        />
                        {active && (
                          <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-white">
                            <Check size={12} />
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <p className="truncate text-xs font-bold text-[#24123f]">{c.name}</p>
                        <p className="text-[11px] text-gray-500">${c.price.toFixed(2)}</p>
                      </div>
                    </button>
                  );
                })}
                {items.length === 0 && (
                  <p className="col-span-2 py-8 text-center text-xs text-gray-400">
                    No items in this category yet.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Not your style */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-purple-50 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-purple-600">STYLEAI</p>
              <h3 className="font-serif text-xl font-bold text-[#24123f]">Not your style?</h3>
              <p className="text-xs text-gray-500">
                Explore another outfit and instantly create a new virtual look.
              </p>
            </div>
            <button
              type="button"
              onClick={changeOutfit}
              className="flex items-center gap-2 rounded-xl bg-[#111729] px-5 py-3 text-sm font-semibold text-white hover:bg-purple-700"
            >
              <Shirt size={15} /> Change Outfit
            </button>
          </div>

          {/* 3 mini steps */}
          <div className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
            {[
              { icon: User, title: "Your Photo", text: "Upload your own photo" },
              { icon: Shirt, title: "Select Clothing", text: "Choose from our collection" },
              { icon: Sparkles, title: "AI Visualization", text: "See your outfit instantly" },
            ].map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex items-center gap-3 rounded-xl border border-purple-100 bg-white p-4"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-700">
                  <Icon size={16} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#24123f]">{title}</p>
                  <p className="text-[11px] text-gray-500">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Camera modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="font-bold text-[#24123f]">Take a photo</p>
              <button type="button" onClick={closeCamera} aria-label="Close camera">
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

export default function VirtualTryOnPage() {
  return (
    <Suspense fallback={null}>
      <TryOnContent />
    </Suspense>
  );
}