import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/service";
import { hasUnlockToken } from "@/lib/security";

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  const { id } = await ctx.params;
  const jar = await cookies();
  if (!await hasUnlockToken(jar.get("admin_verified")?.value, "admin:portal")) return NextResponse.json({ error: "Admin verification required." }, { status: 403 });
  try {
    const { role } = await request.json();
    if (role !== "admin" && role !== "user") return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    const service = createServiceClient();
    const { data: target, error: lookupError } = await service.auth.admin.getUserById(id);
    if (lookupError || !target.user) return NextResponse.json({ error: "User not found." }, { status: 404 });
    const { error } = await service.auth.admin.updateUserById(id, { app_metadata: { ...target.user.app_metadata, role } });
    if (error) throw error;
    return NextResponse.json({ role });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update role." }, { status: 503 }); }
}
