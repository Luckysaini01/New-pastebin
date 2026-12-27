import { codeToHtml } from "shiki";
import PasteTools from "@/components/PasteTools";

export default async function PasteViewer({ paste, canEdit = false }: { paste: { content: string; language: string; title: string; slug: string; note?: string }; canEdit?: boolean }) {
  let html = "";
  try { html = await codeToHtml(paste.content, { lang: paste.language || "plaintext", theme: "github-dark" }); }
  catch { html = `<pre>${paste.content.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)}</pre>`; }
  return <><PasteTools content={paste.content} note={paste.note} slug={paste.slug} canEdit={canEdit} /><div className="code-window"><div className="code-head"><span>{paste.title || "Untitled paste"}</span><span>{paste.language} · <a href={`/p/${paste.slug}/raw`}>raw</a></span></div><div className="code-body" dangerouslySetInnerHTML={{ __html: html }} /></div></>;
}
