import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = { title: "Lucky Pastebin — keep code close", description: "Save, share, and revisit code snippets in one calm workspace." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Navbar />{children}<footer className="site-footer"><span>LUCKY PASTEBIN</span><span>Small snippets, safely kept.</span></footer></body></html>;
}
