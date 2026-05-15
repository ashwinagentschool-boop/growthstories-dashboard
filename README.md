# Growth Stories — Lead Dashboard

Next.js dashboard for the Hyderabad real-estate leads scraper.

## Local dev

```bash
npm install
cp .env.local.template .env.local
# Edit .env.local with your Supabase URL + anon key
npm run dev
```

Opens at http://localhost:3000.

## First-time setup

1. Create `.env.local` from the template.
2. Run `schema_v3_no_auth.sql` once in Supabase SQL Editor (allows the dashboard's anon key to read leads + update status/comments).

## Deploy to Vercel

1. Push this folder to GitHub.
2. Go to https://vercel.com → New Project → import the repo.
3. Add the two env vars (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in Project Settings.
4. Deploy.

## What it does

- Reads all leads + user profiles + hourly batches from Supabase.
- Groups leads by day → hourly batch → individual lead row.
- Inline editing of status + comment (saves to Supabase on change/blur).
- Filters: search, source, status, classification, min quality.
- Click any lead row title to expand and see full body + Claude reasoning + user profile.

## What it does NOT do

- No login (internal tool, obscure URL is the "auth").
- No threaded comments — one editable comment per lead.
- No real-time updates — click Refresh to see new leads, or reload.
