export type Paste = {
  id: string;
  slug: string;
  title: string;
  description: string;
  note: string;
  content: string | null;
  language: string;
  visibility: "public" | "unlisted";
  created_at: string;
  updated_at: string;
  expires_at: string | null;
  user_id: string | null;
  password_hash?: string | null;
  is_protected?: boolean;
};

export const languages = ["plaintext", "javascript", "typescript", "python", "html", "css", "json", "bash", "sql", "markdown"];
