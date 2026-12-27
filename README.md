# Lucky Pastebin

A Next.js pastebin with Supabase authentication, shareable snippets, password locks, syntax highlighting, expiry controls, owner dashboards, profiles, and private admin moderation.

## Features

- Create public or unlisted pastes without an account.
- Sign in with Google, email/password, or a username/password account.
- Add an optional profile name, note, syntax language, and password lock.
- Choose paste expiry: never, 1 day, 7 days, or 30 days.
- Manage owned pastes from the dashboard, including search, filters, edit, and delete.
- Copy and download paste content and notes.
- Use the admin portal at `/admin` to review notes and moderate pastes.

## Local setup

1. Install dependencies with `npm install`.
2. Create `.env.local` with these server and browser settings:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   SUPABASE_SECRET_KEY=
   PASTE_COOKIE_SECRET=
   ADMIN_ACCESS_KEY=
   ```

   Keep `SUPABASE_SECRET_KEY`, `PASTE_COOKIE_SECRET`, and `ADMIN_ACCESS_KEY` private. Never use a `NEXT_PUBLIC_` prefix for them.
3. In Supabase SQL Editor, run the migrations in order: `001_initial.sql`, `002_paste_details.sql`, then `003_paste_expiry.sql`.
4. To enable Google sign-in, configure Google under Supabase **Authentication → Sign In / Providers**, then add your local and production callback URLs to Supabase Auth URL Configuration.
5. Run `npm run dev` and open `http://localhost:3000`.

Username-only accounts do not have email password recovery. Users should keep their user ID and password safe.
