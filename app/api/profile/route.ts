import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, profiles } from "@/db";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { profileUpdateSchema } from "@/lib/validation";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    let [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    if (!profile) {
      const [inserted] = await db
        .insert(profiles)
        .values({
          id: user.id,
          email: user.email ?? "",
          fullName:
            (user.user_metadata?.full_name as string | undefined) ??
            (user.user_metadata?.name as string | undefined) ??
            "",
          avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? "",
        })
        .onConflictDoNothing()
        .returning();
      profile = inserted;
    }

    return NextResponse.json({ profile });
  } catch (err) {
    console.error("[GET /api/profile] error:", err);
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile data", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .insert(profiles)
      .values({
        id: user.id,
        email: user.email ?? "",
        fullName: parsed.data.fullName,
        savedSizes: parsed.data.savedSizes ?? {},
      })
      .onConflictDoUpdate({
        target: profiles.id,
        set: {
          fullName: parsed.data.fullName,
          savedSizes: parsed.data.savedSizes ?? {},
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ profile: updated });
  } catch (err) {
    console.error("[PATCH /api/profile] error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
