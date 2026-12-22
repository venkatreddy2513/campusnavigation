# KARE Campus Map

Mobile-first campus navigation dashboard for **Kalasalingam Academy of Research and Education (KARE)**, Krishnankoil, Tamil Nadu, India.

Built with **React + TypeScript + Tailwind CSS**, **Google Maps (`@vis.gl/react-google-maps`)**, and **Supabase** (PostgreSQL database, Storage, and Auth for the isolated admin portal).

## Features

- **Public Campus Map (`/`)** — Open to everyone with no login required.
  - Clean Google Map with default POI clutter removed so only pinned campus locations stand out.
  - Live **My Location** GPS button with a blue location dot and accuracy halo.
  - Room-numbering guide note, live search bar, and swipeable section filter chips.
  - Location detail bottom sheet / modal showing photo (or clean placeholder), short description, coordinates, **Show on Map**, and **Walk Here**.
  - One-tap Google Maps walking directions using exact coordinates (`destination=LAT,LNG&travelmode=walking`, no origin).
- **Isolated Admin Panel (`/admin`)** — Protected by Supabase Auth (`app_metadata.role = "admin"`).
  - Add, edit, and delete campus locations.
  - Update latitude/longitude manually or capture them automatically with **Use Current Location** (high-accuracy GPS).
  - Upload/replace/remove campus photos stored in Supabase Storage (`campus-images` bucket) and edit short descriptions.
- **Mobile-First Responsive UX**
  - Safe-area inset support (`viewport-fit=cover`), `100dvh` viewport sizing, fluid typography (`clamp()`), `≥ 44px` touch targets, `16px` inputs (prevents iOS auto-zoom), and `prefers-reduced-motion` support.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **Maps:** Google Maps JavaScript API via `@vis.gl/react-google-maps`
- **Backend / Database / Storage / Auth:** Supabase (`@supabase/supabase-js`)
- **Hosting:** Vercel (SPA rewrite configured in `vercel.json`)

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Create `.env.local`** (see `.env.example`):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
   ```
3. **Run development server**
   ```bash
   npm run dev
   ```
   - Public map: `http://localhost:5173/`
   - Admin panel: `http://localhost:5173/admin`
4. **Build for production**
   ```bash
   npm run build
   ```

## Supabase Configuration

- **`public.campus_locations`** — Publicly readable (`SELECT`); `INSERT` / `UPDATE` / `DELETE` restricted by RLS to authenticated users with `app_metadata.role = 'admin'`.
- **`public.profiles`** — Owner-only RLS profile table synced on user creation via `private.handle_new_user()`.
- **`campus-images` Storage bucket** — Publicly readable images; uploads, updates, and deletes restricted by RLS to admins (`app_metadata.role = 'admin'`).

To grant an existing Supabase Auth user admin access to `/admin`, run in the **Supabase SQL Editor**:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'your-admin@klu.ac.in';
```

## Deploying to Vercel

1. Import this GitHub repository into [Vercel](https://vercel.com/).
2. Vercel auto-detects **Vite** (`npm run build`, output directory `dist`), and `vercel.json` handles SPA routing for `/admin`.
3. Add these **Environment Variables** in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_GOOGLE_MAPS_API_KEY` (use an HTTP-referrer-restricted key for your production domain)
4. Deploy!

## License

MIT
