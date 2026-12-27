import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";
import { isValidUsername, normalizeUsername, usernameAuthEmail } from "@/lib/username";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = normalizeUsername(String(body.username || ""));
    const password = String(body.password || "");
    const fullName = String(body.fullName || "").trim().slice(0, 60);
    if (!isValidUsername(username)) return NextResponse.json({ error: "User ID must be 3–24 characters and use only letters, numbers, or underscore." }, { status: 400 });
    if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

    const service = createServiceClient();
    const { data, error } = await service.auth.admin.createUser({
      email: usernameAuthEmail(username),
      password,
      email_confirm: true,
      user_metadata: { username, full_name: fullName, login_type: "username" },
    });
    if (error || !data.user) {
      const message = `${error?.message || ""} ${error?.code || ""}`.toLowerCase();
      if (message.includes("already") || message.includes("exists") || message.includes("registered")) {
        return NextResponse.json({ error: "That user ID is already taken." }, { status: 409 });
      }
      return NextResponse.json({ error: "Could not create this account. Check the server Supabase configuration." }, { status: 503 });
    }

    const supabase = await createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: usernameAuthEmail(username), password });
    if (signInError) {
      await service.auth.admin.deleteUser(data.user.id);
      return NextResponse.json({ error: "Account was created but sign-in could not start. Try signing in with your user ID." }, { status: 503 });
    }
    return NextResponse.json({ created: true, username }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not create the account. Check the server Supabase configuration." }, { status: 503 });
  }
}
