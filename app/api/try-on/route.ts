import { NextResponse } from "next/server";
import { Client } from "@gradio/client";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const photo = formData.get("photo") as File | null;
    const garmentUrl = formData.get("garmentUrl") as string | null;

    if (!photo || !garmentUrl) {
      return NextResponse.json(
        { error: "Photo and garment image are required" },
        { status: 400 }
      );
    }

    // 1. Uploaded photo එක Blob එකක් විදියට ගන්න
    const humanBlob = new Blob([await photo.arrayBuffer()], {
      type: photo.type || "image/jpeg",
    });

    // 2. Garment image එක URL එකෙන් fetch කරලා Blob එකක් කරන්න
    const garmentRes = await fetch(garmentUrl);
    if (!garmentRes.ok) {
      return NextResponse.json(
        { error: "Could not download the selected garment image." },
        { status: 400 }
      );
    }
    const garmentBlob = await garmentRes.blob();

    // 3. Hugging Face Free IDM-VTON Space එකට connect වෙන්න
  const client = await Client.connect("yisol/IDM-VTON", {
  token: process.env.HF_TOKEN as `hf_${string}`,
});
    const result = await client.predict("/tryon", {
      dict: { background: humanBlob, layers: [], composite: null },
      garm_img: garmentBlob,
      garment_des: "stylish fashion outfit",
      is_checked: true,
      is_checked_crop: false,
      denoise_steps: 30,
      seed: 42,
    });

    const data = result.data as Array<{ url?: string } | string>;
    const first = data?.[0];
    const resultUrl =
      typeof first === "string" ? first : first?.url ? first.url : null;

    if (!resultUrl) {
      throw new Error("No image returned from Hugging Face Space.");
    }

    return NextResponse.json({ resultUrl });
  } catch (error) {
    console.error("Free Try-on API error:", error);
    return NextResponse.json(
      {
        error:
          "Free AI server is currently busy. Please try again in a few seconds.",
      },
      { status: 500 }
    );
  }
}