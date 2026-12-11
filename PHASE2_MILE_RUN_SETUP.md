# Phase 2: Run 1 mile setup

This release adds one real sensor-checked task. It needs a Supabase project; the repository does not include project credentials.

## Configure Supabase

1. Create or select the project's Supabase instance.
2. Apply `supabase/migrations/202612110001_run_one_mile.sql` to that database.
3. In Supabase Auth, allow the local development origin and the production HTTPS domain as Site URL / redirect origins. Enable email/password sign-in.
4. Copy `.env.example` to `.env.local` and set the Supabase project URL and public anon key.
5. Add the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` values to the existing Vercel project's production and preview environments.

The Vite anon key is public by design. Never put a Supabase service-role key in a `VITE_` variable or browser code. Run records are protected by row-level security and the browser cannot insert or update them directly.

## Run locally

```sh
npm install
npm run dev
npm test
npm run build
```

Use HTTPS on a physical phone to check location and motion permissions. The browser needs a working GPS, accelerometer and gyroscope; the phone must stay awake with this page visible. The live route is held in memory, sent to the authenticated database function for validation, and not persisted as a route. If the page reloads during a run, the unfinished server session must be discarded because its in-memory GPS and motion evidence cannot be recovered.

The movement detector thresholds are configurable and provisional. The server duplicates the GPS limits (35 m accuracy, 15 s gaps, 8 m/s segment speed, 3 m displacement) so it independently recomputes the route; keep both implementations aligned when tuning. They require real device runs before the feature can be considered validated for general use. Browser evidence is not hardware attestation and cannot prove that a human ran.
