import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";
import { createClient } from "@/lib/supabase/server";

async function ProfileContent() {
  await io();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const metadata = user.user_metadata || {};
  const initialName = typeof metadata.full_name === "string" ? metadata.full_name : typeof metadata.name === "string" ? metadata.name : "";
  const accountId = metadata.login_type === "username" && typeof metadata.username === "string" ? `User ID: ${metadata.username}` : user.email || "";
  return <main className="page-shell content-page profile-page"><span className="eyebrow">Account settings</span><h1 className="page-title">Your profile</h1><p className="subtle">Choose the name you want to see in your navbar.</p><ProfileForm initialName={initialName} email={accountId} /></main>;
}

export default function ProfilePage() {
  return <Suspense fallback={<main className="page-shell content-page"><div className="empty">Loading your profile…</div></main>}><ProfileContent /></Suspense>;
}
