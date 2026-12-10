# NovaPark

A web app for renting private parking spots near Villanova, built for underclassmen who
can't get campus parking. Freshmen can't park on campus at all, and sophomores can only park
if they live on Cabrini Campus. NovaPark connects them with nearby residents and businesses
that have spare spots.

- **Drivers** browse open spots on a map, claim one by entering their license plate and the
  days they're staying, then pay the owner through the Venmo link shown in the app.
- **Owners** list a spot by dropping a pin on a map, setting a daily price and adding their
  Venmo handle. Their dashboard shows which license plates are parked in their spots, and
  lets them mark payments as received and pause or remove listings.

## Team

| Name | Role |
| --- | --- |
| Thomas Dzik | Backend lead: Supabase auth, database schema and security policies, server actions, claim and availability logic, rate limiting, deployment |
| Michael Formosa | Frontend lead: UI and Tailwind styling, map and pin drop, sign-up and login pages, listing and claim pages, owner dashboard |

## Technologies

- [Next.js](https://nextjs.org) 16 (App Router, React 19, server actions)
- [Tailwind CSS](https://tailwindcss.com) 4
- [Supabase](https://supabase.com): Postgres database and email/password authentication
- [Leaflet](https://leafletjs.com) with [OpenStreetMap](https://www.openstreetmap.org) map tiles
- Hosted on [Vercel](https://vercel.com)

## Running it locally

You need [Node.js](https://nodejs.org) (the LTS version) and a Supabase project.

```bash
npm install
cp .env.example .env.local   # then fill in the two Supabase values
npm run dev
```

Open http://localhost:3000. Every page returns an error until `.env.local` has both values
(Supabase dashboard → Project Settings → API).

### Database setup

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor. It creates the
`spots` and `claims` tables, the security policies, the price and rate-limit triggers, and the
booked-dates function. Email confirmation should be turned off (Authentication → Providers →
Email) so new users are logged in right after signing up.

## Deploying to Vercel

1. Import the GitHub repository in Vercel (it detects Next.js automatically).
2. Add the two environment variables from `.env.example` under Project Settings → Environment Variables.
3. Deploy. `npm run build` must pass, so run it locally first.

## Project structure

```
app/                     Pages (each folder is a URL)
  page.tsx               /            Home page
  (auth)/login, signup   /login, /signup
  spots/page.tsx         /spots       Map of open spots
  spots/new/             /spots/new   List a spot (pin drop)
  spots/[spotId]/claim/  /spots/:id/claim   Claim a spot, then pay on Venmo
  claims/                /claims      My claims (driver)
  dashboard/             /dashboard   Owner dashboard
  actions/               Server actions: create spot, claim, mark paid, pause/remove
components/
  layout/                Navbar and account menu
  map/                   Leaflet maps (browse map, pin-drop map, blurred home map)
  spots/                 Listing form and claim form
  dashboard/             Remove-listing button
  auth/                  Error message shown above forms
  ui/                    Shared pieces: buttons/inputs styles, hang tag, license plate, chips
lib/
  queries.ts             Database reads
  supabase/              Supabase clients for the browser and server
  types.ts, format.ts    Data types and small formatting helpers
proxy.ts                 Keeps users logged in and protects pages that need an account
supabase/schema.sql      Database tables, security policies and triggers
```

See [DECISIONS.md](DECISIONS.md) for notes on a few backend design choices.

## Deploying to Vercel (from this folder)

Deploys upload this folder with the Vercel CLI; pushing to GitHub does not redeploy.
Pull first so you deploy what's on GitHub (`git pull`, and `git status` should be clean).

```bash
npx vercel login
npx vercel                      # first time: set up the project, makes a preview deploy
npx vercel env add NEXT_PUBLIC_SUPABASE_URL                # paste the value from .env.local
npx vercel env add NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY    # same
npx vercel                      # redeploy the preview so it picks up the env values
npx vercel --prod               # after the preview works: the real site
```

When `vercel env add` asks which environments, choose all of them (Production, Preview, Development).
Without both values every page returns a 500 error.
