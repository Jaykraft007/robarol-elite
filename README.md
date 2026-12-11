# Robarol Monolith

Monolith workspace for the Robarol frontend and Supabase-backed backend.

## Structure

- `client/` React + Vite frontend
- `server/` Express API for auth, listings, uploads, and inquiries
- `shared/` shared contracts used by client and server
- `supabase/` SQL migration for the initial schema and policies

## Setup

1. Install dependencies:
   - `npm install --workspaces`
2. Copy env files:
   - `client/.env.example` to `client/.env`
   - `server/.env.example` to `server/.env`
3. Apply the SQL in `supabase/migrations/20260526000000_initial_schema.sql` to your Supabase project.
4. Create at least one Supabase Auth user and add that user id to `public.admin_users`.

## Commands

- `npm run dev`
- `npm run build`
- `npm run seed`

## SEO build

The client build (`npm run build`) runs `client/scripts/prerender.mjs` after Vite. It reads the public listings from Supabase and generates one crawlable page per listing under `/inventory/<slug>`, a `sitemap.xml`, a `404.html`, and unique title, description, canonical, and structured-data tags for each public page. New or edited listings appear in search-facing pages on the next deploy. Runtime page titles and meta are kept in sync by `client/src/modules/seo/seo.ts`.

## Inquiry Emails

Public inquiry forms submit through the Supabase Edge Function at `supabase/functions/submit-inquiry`.
The function saves the inquiry, sends the customer acknowledgment, and notifies `yachts@robarol.com`.

Required production setup:

1. Verify `robarol.com` with Resend so `Robarol <yachts@robarol.com>` can send transactional email.
2. Set Supabase Function secrets:
   - `RESEND_API_KEY`
   - `TURNSTILE_SECRET_KEY`
   - `MAIL_FROM_NAME=Robarol`
   - `MAIL_FROM_ADDRESS=yachts@robarol.com`
   - `MAIL_ADMIN_TO=yachts@robarol.com`
   - `SITE_URL=https://www.robarol.com`
3. Set `VITE_TURNSTILE_SITE_KEY` in the frontend deploy environment.
4. Apply all Supabase migrations, including the migration that drops public anonymous inquiry inserts.
5. Deploy the function with `supabase functions deploy submit-inquiry`.
