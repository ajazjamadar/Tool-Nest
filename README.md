# ToolNest

ToolNest is a clean, responsive AI tools directory built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Supabase**. Use it to catalog AI tools you discover, search your collection by name or description, and add, edit, or delete entries.

## Features

- **Tool Cards**: Displays each tool's logo (or monogram fallback), name, short description, and external website link.
- **Safe External Links**: Clicking a tool card opens its website in a new tab with `rel="noopener noreferrer"`.
- **GitHub Repository & Pro Status**: Add an optional GitHub repository URL on demand and mark paid tools with a Pro badge.
- **Categories**: Assign each tool to an existing category or create a new category while adding or editing a tool.
- **Add, Edit & Delete**: Modal form for adding/editing tools with inline validation (`http://` / `https://` URL checks and required-field validation) plus delete confirmation.
- **Logo URL or File Upload**: Paste an image URL or upload an image (PNG, JPG, WebP, GIF, SVG up to 2 MB) to Supabase Storage.
- **Instant Search**: Filter tools by name or short description.
- **Clear States**: Skeleton loading grid, empty directory & empty search states, and actionable error/configuration notices.

---

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ and `npm`
- A free [Supabase](https://supabase.com/) project

---

## 1. Set Up Supabase

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** in your Supabase project, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it.

This script creates:
- `public.tools` table (`id`, `name`, `logo_url`, `short_description`, `website_url`, `github_url`, `category`, `is_premium`, `created_at`, `updated_at`) with length/URL check constraints and an `updated_at` trigger. The website is required; the GitHub repository URL and category are optional at the database level.
- Row Level Security (RLS) policies allowing read, insert, update, and delete access for a personal/single-workspace catalog. *(If you later add user accounts, update these policies to require `authenticated` users.)*
- A public `tool-logos` Storage bucket (2 MB limit, image MIME types only) and storage access policies for uploaded logos.

For an existing database, run [`004_add_category_and_legacy_columns.sql`](./supabase/migrations/004_add_category_and_legacy_columns.sql) in the Supabase SQL Editor. It adds any missing GitHub repository, Premium status, and category columns without changing existing tool entries, then refreshes the API schema cache. You can also rerun `supabase/schema.sql`.

---

## 2. Configure Environment Variables

1. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

2. In your Supabase Dashboard, go to **Project Settings -> API** and copy:
   - **Project URL** -> `VITE_SUPABASE_URL`
   - **anon / public key** -> `VITE_SUPABASE_ANON_KEY`

3. Paste those values into `.env` (never commit `.env` to git).

   *(Note: If you connect Supabase through Vercel's official integration, Vercel automatically provides `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` — ToolNest supports both `VITE_SUPABASE_*` and `NEXT_PUBLIC_SUPABASE_*` automatically.)*

---

## 3. Run Locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Useful Scripts

- `npm run dev` — Start local Vite dev server
- `npm run build` — Type-check (`tsc -b`) and build production bundle to `dist/`
- `npm run preview` — Preview the production build locally
- `npm run typecheck` — Run TypeScript type checks
- `npm test` — Run unit and component tests with Vitest

---

## 4. Deploying to Vercel (When Ready)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/) (Vercel automatically detects Vite).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings -> Environment Variables** in Vercel (or link Supabase via Vercel's integration, which sets `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Deploy.
