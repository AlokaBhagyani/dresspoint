import { NextResponse } from "next/server";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export async function POST(request: Request) {
  try {
    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: "REPLICATE_API_TOKEN is missing in .env.local" },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const photo = formData.get("photo") as File | null;
    const garmentUrl = formData.get("garmentUrl") as string | null;
    const category = (formData.get("category") as string | null) || "dresses";

    if (!photo || !garmentUrl) {
      return NextResponse.json(
        { error: "Photo and garment image are required" },
        { status: 400 }
      );
    }

    // Uploaded photo එක base64 data URI එකකට convert කරන්න
    const bytes = await photo.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const humanImg = `data:${photo.type};base64,${base64}`;

    // Category එක IDM-VTON format එකට map කරන්න
    const vtonCategory =
      category === "Dresses" || category === "Suits"
        ? "dresses"
        : category === "Bottoms"
          ? "lower_body"
          : "upper_body";

    const output = await replicate.run(
      "cuuupid/idm-vton:0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985",
      {
        input: {
          crop: false,
          seed: 42,
          steps: 30,
          category: vtonCategory,
          force_dc: false,
          garm_img: garmentUrl,
          human_img: humanImg,
          mask_only: false,
          garment_des: "stylish fashion outfit",
        },
      }
    );

    const resultUrl =
      typeof output === "string"
        ? output
        : Array.isArray(output)
          ? String(output[0])
          : String(output);

    return NextResponse.json({ resultUrl });
  } catch (error) {
    console.error("Try-on API error:", error);
    return NextResponse.json(
      { error: "Failed to generate virtual try-on preview" },
      { status: 500 }
    );
  }
}