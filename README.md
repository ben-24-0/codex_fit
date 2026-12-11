# Sidequest

Sidequest is a gamified fitness and cognitive development app built with React, Vite, and TypeScript.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set the Supabase project URL and public anon key.
3. Apply the SQL migration in `supabase/migrations/` to the Supabase project.
4. Start the app with `npm run dev`.

The Phase 2 one-mile run uses live browser GPS, accelerometer, and gyroscope readings. See [PHASE2_MILE_RUN_SETUP.md](PHASE2_MILE_RUN_SETUP.md) for its configuration and validation requirements. Test on a physical phone before production use.
