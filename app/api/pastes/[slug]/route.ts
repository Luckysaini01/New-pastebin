import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createClient } from "@/lib/supabase/server";

function expiryFromDuration(value: unknown): string | null {
  const days = value === "1d" ? 1 : value === "7d" ? 7 : value === "30d" ? 30 : 0;
  return days ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString() : null;
}

export async function PUT(request: Request, ctx: RouteContext<"/api/pastes/[slug]">) {
  const { slug } = await ctx.params;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const body = await request.json();
    const content = String(body.content || "");
    if (!content.trim() || content.length > 500_000) return NextResponse.json({ error: "Paste must contain between 1 and 500,000 characters." }, { status: 400 });
    const password = String(body.password || "");
    const action = body.passwordAction === "set" ? "set" : body.passwordAction === "remove" ? "remove" : "keep";
    if (action === "set" && password.length < 4) return NextResponse.json({ error: "New password must be at least 4 characters." }, { status: 400 });

    const update: Record<string, unknown> = {
      title: String(body.title || "").slice(0, 120),
      description: String(body.description || "").slice(0, 300),
      note: String(body.note || "").slice(0, 500),
      content,
      language: String(body.language || "plaintext").slice(0, 40),
      visibility: body.visibility === "unlisted" ? "unlisted" : "public",
      updated_at: new Date().toISOString(),
    };
    if (body.expiresIn !== "keep") update.expires_at = expiryFromDuration(body.expiresIn);
    if (action === "set") update.password_hash = await bcrypt.hash(password, 10);
    if (action === "remove") update.password_hash = null;
    const { data, error } = await supabase.from("pastes").update(update).eq("slug", slug).eq("user_id", user.id).select("slug").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Paste not found or you are not its owner." }, { status: 404 });
    return NextResponse.json({ slug });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update paste." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/pastes/[slug]">) {
  const { slug } = await ctx.params;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const { data, error } = await supabase.from("pastes").delete().eq("slug", slug).eq("user_id", user.id).select("slug").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Paste not found or you are not its owner." }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not delete paste." }, { status: 503 });
  }
}
