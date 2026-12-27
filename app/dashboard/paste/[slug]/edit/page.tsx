import { Suspense } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import EditPasteForm from "@/components/EditPasteForm";
import { createClient } from "@/lib/supabase/server";

async function EditContent({ params }: { params: PageProps<"/dashboard/paste/[slug]/edit">["params"] }) {
  await io();
  const { slug } = await params;
  let supabase;
  try { supabase = await createClient(); } catch { redirect("/login?setup=supabase"); }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("pastes").select("id,slug,title,description,note,content,language,visibility,created_at,updated_at,expires_at,user_id,password_hash").eq("slug", slug).eq("user_id", user.id).maybeSingle();
  if (!data) notFound();
  const { password_hash, ...safePaste } = data;
  return <main className="page-shell content-page"><span className="eyebrow">Owner access</span><h1 className="page-title">Edit paste</h1><EditPasteForm paste={safePaste} hasPassword={Boolean(password_hash)} /></main>;
}

export default function EditPage({ params }: PageProps<"/dashboard/paste/[slug]/edit">) {
  return <Suspense fallback={<main className="page-shell content-page"><div className="empty">Loading paste…</div></main>}><EditContent params={params} /></Suspense>;
}
