import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

function expiryFromDuration(value: unknown): string | null {
  const days = value === "1d" ? 1 : value === "7d" ? 7 : value === "30d" ? 30 : 0;
  return days ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString() : null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const content = String(body.content || "");
    if (!content.trim() || content.length > 500_000) return NextResponse.json({ error: "Paste must contain between 1 and 500,000 characters." }, { status: 400 });
    const password = String(body.password || "");
    if (password && password.length < 4) return NextResponse.json({ error: "Password must be at least 4 characters." }, { status: 400 });

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const slug = nanoid(8);
    const expiresAt = expiryFromDuration(body.expiresIn);
    const values = {
      slug,
      title: String(body.title || "").slice(0, 120),
      description: String(body.description || "").slice(0, 300),
      note: String(body.note || "").slice(0, 500),
      content,
      language: String(body.language || "plaintext").slice(0, 40),
      visibility: body.visibility === "unlisted" ? "unlisted" : "public",
      password_hash: password ? await bcrypt.hash(password, 10) : null,
      expires_at: expiresAt,
    };

    if (user) {
      const { error } = await supabase.from("pastes").insert({ ...values, user_id: user.id });
      if (error) throw error;
    } else {
      const { error } = await createServiceClient().rpc("create_anonymous_paste_with_details_and_expiry", {
        p_slug: slug, p_title: values.title, p_description: values.description, p_note: values.note,
        p_content: content, p_language: values.language, p_visibility: values.visibility,
        p_password_hash: values.password_hash, p_expires_at: expiresAt,
      });
      if (error) throw error;
    }
    return NextResponse.json({ slug }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Storage is not configured." }, { status: 503 });
  }
}
