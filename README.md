# ToolNest

ToolNest is a clean, responsive AI tools directory built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Supabase**. Use it to catalog AI tools you discover, search your collection by name or description, and add, edit, or delete entries.

## Features

- **Tool Cards**: Displays each tool's logo (or monogram fallback), name, short description, and website or repository link.
- **Safe External Links**: Clicking a tool card opens its website, or its repository when no website is provided, in a new tab with `rel="noopener noreferrer"`.
- **Website or GitHub Repository & Pro Status**: Add either a website URL or GitHub repository URL (or both), and mark paid tools with a Pro badge.
- **Categories**: Assign each tool to an existing category or create a new category while adding or editing a tool.
- **MCP Directory**: Add MCP servers with a name, description, and supported apps, then browse them separately from AI tools.
- **Repositories View**: Quickly find AI tools that have a saved GitHub repository URL.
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
- `public.tools` table (`id`, `entry_type`, `name`, `logo_url`, `short_description`, `website_url`, `github_url`, `category`, `available_in`, `is_premium`, `created_at`, `updated_at`) with length/URL check constraints and an `updated_at` trigger. AI tools require a valid website or GitHub repository URL; MCP entries do not require links.
- Row Level Security (RLS) policies allowing read, insert, update, and delete access for a personal/single-workspace catalog. *(If you later add user accounts, update these policies to require `authenticated` users.)*
- A public `tool-logos` Storage bucket (2 MB limit, image MIME types only) and storage access policies for uploaded logos.

For an existing database, rerun [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor. It adds missing GitHub, Premium, category, MCP type, and supported-app fields, updates the URL constraints to allow AI tools with either a website or GitHub repository URL, then refreshes the API schema cache.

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
