import { NextResponse } from "next/server";
import { getDb, products } from "@/db";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    const { message } = (await request.json()) as { message?: string };
    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const dbProducts = await db.select().from(products).limit(30);

    if (dbProducts.length === 0) {
      return NextResponse.json({
        text: "Sorry, there are no products in the store right now.",
        products: [],
      });
    }

    // Tokens ඉතුරු කරන්න කෙටි format එකක් (description නැතුව)
    const catalogLines = dbProducts
      .map(
        (p) =>
          `${p.id}|${p.name}|${p.category ?? "General"}|$${((p.priceCents ?? 0) / 100).toFixed(0)}`
      )
      .join("\n");

    const systemPrompt = `You are StyleAI, a friendly personal fashion stylist for DressPoint.
Available products (format: id|name|category|price):
${catalogLines}

Rules:
1. Reply in 1-2 short, friendly sentences matching the user's request (English, or Singlish/Sinhala if user writes in Sinhala/Singlish).
2. Pick up to 3 matching product IDs from the list above (e.g. pick actual dresses for wedding/party).
3. Return ONLY valid JSON:
{"text":"your reply","productIds":["id1","id2"]}`;

    const groqRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        }),
      }
    );

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      console.error("Groq API error:", errText);
      return NextResponse.json({ error: "AI service error" }, { status: 500 });
    }

    const groqData = await groqRes.json();
    const rawContent = groqData.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(rawContent) as {
      text?: string;
      productIds?: string[];
    };

    const matchedProducts = (parsed.productIds ?? [])
      .map((id) => dbProducts.find((p) => p.id === id))
      .filter((p): p is (typeof dbProducts)[number] => Boolean(p))
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category ?? "Dresses",
        price: (p.priceCents ?? 0) / 100,
        image:
          Array.isArray(p.images) && p.images.length > 0
            ? p.images[0]
            : (p as { image?: string }).image ?? "/placeholder.png",
        rating: 4.8,
        colors: [],
        occasions: [],
      }));

    return NextResponse.json({
      text: parsed.text || "Here are my top picks from DressPoint!",
      products: matchedProducts,
    });
  } catch (error) {
    console.error("POST /api/style-ai error:", error);
    return NextResponse.json(
      { error: "Failed to get AI styling advice." },
      { status: 500 }
    );
  }
}