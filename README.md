# Lucky Pastebin

A Next.js pastebin with Supabase Auth, permanent paste links, password locks, syntax highlighting, owner editing and deletion, anonymous recent-paste recovery, and an admin moderation panel.

## Run locally

1. Create a Supabase project. In **Project Settings â†’ API**, copy the project URL, publishable key, and secret key into `.env.local`.
2. Set `PASTE_COOKIE_SECRET` to a random secret with at least 32 characters. This signs password-unlock and admin verification cookies.
3. Create a bcrypt hash for your admin PIN and put it in `ADMIN_PIN_HASH`:

   ```powershell
   node -e "require('bcryptjs').hash('your-pin', 10).then(console.log)"
   ```

4. In Supabase SQL Editor, run `supabase/migrations/001_initial.sql`.
5. In Supabase Auth, create or promote your admin user by setting its `app_metadata` to `{ "role": "admin" }` with the Supabase admin tooling. Never put the secret key in browser code.
6. Restart the dev server after editing environment values, then run `npm run dev`.

## Features

- Email/password sign-up and login through Supabase Auth.
- Public and unlisted paste links; optional bcrypt password lock.
- Protected paste content stays out of the public safe view. Unlock cookies are HTTP-only and expire after one hour.
- Server-side Shiki highlighting and client-side highlight.js after password unlock.
- Dashboard with search, visibility/password filters, pagination, owner-only edit and confirmed delete.
- Anonymous paste slugs saved locally, then claimable after sign-in.
- Admin moderation requires an admin app role, a bcrypt PIN, and the server service key.

The application needs a configured Supabase project for paste and auth flows. Keep `.env.local` private.




## Google sign-in

Enable Google under Supabase **Authentication → Sign In / Providers** and enter your Google OAuth client ID and secret there. In Google Cloud, add Supabase's callback URL shown in that provider settings page as an authorized redirect URI. Add http://localhost:3000/auth/callback to Supabase **Authentication → URL Configuration → Redirect URLs** (and the deployed callback URL when deploying). The app's login and signup pages now include Google OAuth buttons.


To enable optional paste descriptions and notes, run supabase/migrations/002_paste_details.sql after migration 001 in the Supabase SQL Editor.
