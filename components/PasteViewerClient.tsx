"use client";
import { useEffect, useRef } from "react";
import hljs from "highlight.js/lib/common";
import "highlight.js/styles/github-dark.css";
import PasteTools from "@/components/PasteTools";

export default function PasteViewerClient({ content, language, title = "Unlocked paste", slug, note, canEdit = false }: { content: string; language: string; title?: string; slug: string; note?: string; canEdit?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (ref.current) { ref.current.textContent = content; ref.current.removeAttribute("data-highlighted"); if (language && language !== "plaintext") hljs.highlightElement(ref.current); } }, [content, language]);
  return <><PasteTools content={content} note={note} slug={slug} canEdit={canEdit} /><div className="code-window"><div className="code-head"><span>{title}</span><span>{language}</span></div><div className="code-body"><pre><code ref={ref} className={language === "plaintext" ? "" : `language-${language}`} /></pre></div></div></>;
}
