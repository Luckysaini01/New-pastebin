import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/service";
import { hasUnlockToken } from "@/lib/security";

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/pastes/[slug]">) {
  const { slug } = await ctx.params;
  const jar = await cookies();
  if (!await hasUnlockToken(jar.get("admin_verified")?.value, "admin:portal")) return NextResponse.json({ error: "Admin verification required." }, { status: 403 });
  try {
    const { error } = await createServiceClient().from("pastes").delete().eq("slug", slug);
    if (error) throw error;
    return NextResponse.json({ deleted: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not delete paste." }, { status: 503 }); }
}
