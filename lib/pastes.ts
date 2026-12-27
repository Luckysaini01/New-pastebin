import { createClient } from "@/lib/supabase/server";
import type { Paste } from "@/lib/types";

export async function getPaste(slug: string): Promise<Paste | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("pastes_safe").select("*").eq("slug", slug).maybeSingle();
    return data as Paste | null;
  } catch { return null; }
}

export async function getRecentPastes(): Promise<Paste[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("pastes_safe").select("id,slug,title,description,note,content,language,visibility,created_at,updated_at,expires_at,user_id,is_protected").eq("visibility", "public").order("created_at", { ascending: false }).limit(6);
    return (data ?? []) as Paste[];
  } catch { return []; }
}

