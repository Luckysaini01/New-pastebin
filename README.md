# Lucky Pastebin

Lucky Pastebin ek web app hai jahan code snippets, notes, aur chhote text safely save karke shareable link se khole ja sakte hain. Account banana optional hai: visitor bina signup ke paste bana sakta hai; account wale users apni paste library manage karte hain.

## Project ka simple flow

1. User paste ka title, content, language, visibility, optional note, password lock, aur expiry choose karta hai.
2. App paste ko Supabase Postgres mein save karta hai aur short slug banata hai.
3. User ko `/p/SLUG` share link milta hai; link copy ya open kiya ja sakta hai.
4. Visitor link kholta hai. Password lock laga ho to pehle password verify hota hai; expiry ho chuki ho to content nahi dikhta.
5. Logged-in owner dashboard se paste search, filter, edit, delete, aur dobara share kar sakta hai.
6. Admin secret key se `/admin` kholkar users ke notes dekh aur pastes moderate kar sakta hai.

## Features

### Paste banana aur share karna

- Login ke bina bhi paste create ho sakta hai.
- Public paste recent shared list mein aa sakta hai; unlisted paste sirf link se khulta hai.
- Title, description, note, syntax language, aur optional password lock.
- Password database mein bcrypt hash ke roop mein store hota hai.
- Create hone ke baad shareable link, **Copy Link**, aur **Open** options.
- Paste content aur note copy/download karne ke options.
- Code syntax highlighting with Shiki; unlocked password paste ke liye client-side highlight.js.
- Raw text route: `/p/SLUG/raw`.

### Expiry

Paste create ya edit karte waqt expiry choose kar sakte ho:

- Never expires
- 1 day
- 7 days
- 30 days

Expiry ke baad normal paste view content nahi deta. Raw aur password verification routes bhi expired paste ko reject karte hain. Owner dashboard se expiry extend, remove, ya paste delete kar sakta hai.

### Accounts aur profile

Signup optional hai. Account banane ke liye ye options hain:

- Google sign-in
- Email + password (Gmail zaroori nahi; kisi bhi valid email provider ka address chalega)
- User ID + password; User ID mein 3–24 letters, numbers, ya underscore (`_`) allowed hain

Login field email ya User ID dono accept karta hai. Profile name optional hai aur `/profile` se edit hota hai. Username-only account ke paas email password recovery nahi hoti, isliye User ID aur password sambhal ke rakho.

Anonymous user ke recent paste slugs browser localStorage mein rehte hain. Login ke baad **Claim** option se eligible anonymous pastes account mein la sakte ho.

### Dashboard

`/dashboard` sirf signed-in user ke liye hai. Ismein owner ke pastes, search, visibility/protected filters, pagination, views, dates, expiry, edit, delete, aur naya paste banane ka option hai.

### Admin portal

`/admin` par `ADMIN_ACCESS_KEY` se unlock hota hai. Verification cookie 1 ghante tak valid rehti hai. Admin panel mein all-user paste notes, paste moderation, aur user-role controls hain. Supabase secret key sirf server-side code mein use hoti hai.

## Tech stack

- **Frontend:** Next.js App Router, React, Tailwind CSS
- **Auth:** Supabase Auth (email/password aur Google OAuth)
- **Database:** Supabase Postgres, RLS policies, safe public view, view-count RPC
- **Password protection:** bcryptjs
- **Syntax highlighting:** Shiki aur highlight.js
- **Short links:** nanoid

## Important routes

| Route | Kaam |
| --- | --- |
| `/` | Landing page, paste form, recent public pastes |
| `/login` | Google, email, ya User ID login |
| `/signup` | Google, email, ya User ID signup |
| `/auth/callback` | Supabase OAuth callback; session cookie set karke dashboard par bhejta hai |
| `/dashboard` | Logged-in user ki paste library |
| `/dashboard/new` | Naya paste |
| `/dashboard/paste/[slug]/edit` | Owner-only paste edit |
| `/p/[slug]` | Public/unlisted paste view aur password gate |
| `/p/[slug]/raw` | Plain-text paste output |
| `/profile` | Display name edit |
| `/admin` | Secret-key admin panel |

## Project folders

- `app/` — Next.js pages, API handlers, OAuth callback
- `components/` — Navbar, auth button, paste form/viewer, password gate, dashboard controls
- `lib/supabase/` — browser, server, aur service-role Supabase clients
- `lib/security.ts` — signed unlock-cookie helpers
- `lib/username.ts` — User ID validation aur auth mapping
- `supabase/migrations/` — database tables, policies, views, RPCs, aur expiry
- `proxy.ts` — Supabase session refresh aur private dashboard guard

## Local setup

### 1. Dependencies

Node.js 20.9+ recommended.

```bash
npm install
```

### 2. Environment variables

Project root mein `.env.local` banao:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SERVER_ONLY_SUPABASE_SECRET_KEY
PASTE_COOKIE_SECRET=YOUR_RANDOM_SERVER_SECRET
ADMIN_ACCESS_KEY=YOUR_RANDOM_ADMIN_KEY
```

- `NEXT_PUBLIC_` variables browser mein visible hote hain; sirf Supabase URL aur publishable key yahan rakho.
- `SUPABASE_SECRET_KEY`, `PASTE_COOKIE_SECRET`, aur `ADMIN_ACCESS_KEY` server-only aur private rakho.
- `.env.local` Git ignore karta hai. Is file ke actual values GitHub, README, ya chat mein paste mat karo.
- Admin login ke liye `ADMIN_ACCESS_KEY` use hota hai. `ADMIN_PIN_HASH` purane flow ka variable hai aur ab required nahi.

### 3. Supabase database

Supabase Dashboard → **SQL Editor** mein migrations isi order mein run karo:

1. `supabase/migrations/001_initial.sql`
2. `supabase/migrations/002_paste_details.sql`
3. `supabase/migrations/003_paste_expiry.sql`

Migrations tables, RLS, `pastes_safe` view, anonymous paste RPC, details/notes, aur expiry setup karti hain. App wahi Supabase project use kare jahan ye migrations chalayi gayi hain.

### 4. Google OAuth

1. Google Cloud Console mein **OAuth Client → Web application** banao.
2. Google ke **Authorized redirect URI** mein Supabase Auth callback add karo. Exact URI Supabase Auth ke Google provider setup par dikhaya jata hai; format `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback` hota hai.
3. Supabase Dashboard → **Authentication → Sign In / Providers → Google** mein Google Client ID aur Client Secret save karke provider enable karo.
4. Supabase Auth **URL Configuration → Redirect URLs** mein local callback `http://localhost:3000/auth/callback` aur production callback `https://YOUR_DOMAIN/auth/callback` allow karo.

### 5. Run aur quality checks

```bash
npm run dev
```

Browser mein `http://localhost:3000` kholo.

```bash
npm run lint
npx tsc --noEmit
```

## Vercel deploy

1. Vercel mein **Add New → Project** se `Luckysaini01/New-pastebin` GitHub repo import karo.
2. Vercel Project Settings → **Environment Variables** mein upar wale paanch variables add karo. Server-only secrets ko `NEXT_PUBLIC_` prefix mat do.
3. Supabase Auth redirect allowlist mein Vercel domain ka `/auth/callback` add karo. Google Cloud ke Authorized redirect URI mein Supabase ka callback URI hi rahega.
4. Production deploy ke baad `/login`, Google sign-in, paste create, dashboard, aur `/admin` check karo.

