# Calorie Tracker

Log what you eat by searching foods or scanning a barcode, and track calories and macros against daily goals.

Built with Next.js 16 (App Router, Cache Components, React Compiler), Tailwind v4, Supabase (auth and Postgres) and the FatSecret Platform API.

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). It creates the `profiles` and `food_entries` tables with row-level security.
3. Under **Authentication → URL Configuration**:
   - set **Site URL** to `http://localhost:3000` (your real domain once deployed);
   - add `http://localhost:3000/auth/confirm` (and the deployed equivalent) to **Redirect URLs**.
4. Copy the project URL and the **publishable** key from **Project Settings → API Keys**.

### 2. FatSecret

1. Sign up at [platform.fatsecret.com](https://platform.fatsecret.com) and create an app to get a Client ID and Client Secret (OAuth 2.0).
2. Add your public IP address to the key's **IP allowlist**. Requests from any other address are rejected, including from your laptop on a different network.
3. To use barcode scanning, apply for **Premier Free** (free for startups and students). Once approved, set `FATSECRET_SCOPE="premier barcode"`.

### 3. Environment

```bash
cp .env.example .env.local   # then fill in the values
```

The FatSecret keys have no `NEXT_PUBLIC_` prefix on purpose, so they never reach the browser. Never commit `.env.local`.

### 4. Run

```bash
npm install
npm run fatsecret:check   # confirms the key, scope and IP allowlist
npm run dev
```

The barcode camera only works over HTTPS (or on `localhost`). To test on your phone over your network:

```bash
npx next dev --experimental-https
```

Then open `https://<your-computer's-LAN-IP>:3000` on the phone and accept the certificate warning. You can always type the barcode number in by hand instead.

## How it works

- **Auth**: `src/proxy.ts` refreshes the Supabase session and redirects signed-out visitors to `/login`. Every page, Server Action and API route also checks the user itself (`src/lib/auth.ts`).
- **FatSecret** (`src/lib/fatsecret.ts`) runs on the server only. The browser talks to `/api/foods/*`, which requires sign-in.
- **Storage**: the database keeps only `food_id`, `serving_id`, quantity, meal and date. Names and nutrition are fetched from FatSecret and cached for under 23 hours, as FatSecret's terms require (only IDs may be stored long-term).
- **Barcodes**: `@zxing/browser` reads EAN-13, EAN-8, UPC-A and UPC-E. Codes are converted to GTIN-13 (`src/lib/barcode.ts`) before lookup.
- **Time zone**: the browser stores its time zone in a `tz` cookie, so "today" is your today.

## FatSecret terms checklist

- The attribution snippet in `src/app/layout.tsx` must stay **exactly** as provided. It appears on every page, including `/login`, which can be seen without signing in.
- The footer states that the app isn't medical or nutrition advice.
- Don't store FatSecret content (names, nutrients) in the database. Store IDs only.

## Deploying (Railway)

FatSecret only accepts requests from allowlisted IPs, so the server needs a fixed outbound IP. Railway provides one.

1. **Push the code to GitHub.** Railway deploys from a branch. This repo's work is on `master`.
2. **Create the service.** At [railway.com](https://railway.com): **New Project → Deploy from GitHub repo**, then pick the repo and the `master` branch. Railway detects Next.js and runs `npm run build` and `npm start`.
3. **Add the environment variables** under **Variables**. These are the same five as `.env.local`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `FATSECRET_CLIENT_ID`, `FATSECRET_CLIENT_SECRET`, `FATSECRET_SCOPE`.
   The `NEXT_PUBLIC_` values are baked in at build time, so redeploy after changing them.
4. **Get a public address.** Under **Settings → Networking**, click **Generate Domain**. You get something like `calorie-tracker-production.up.railway.app`.
5. **Turn on the static outbound IP.** Under **Settings → Networking**, enable **Static Outbound IPs**. This may need a paid plan. Copy the IP and add it to your FatSecret key's IP allowlist (keep your home IP there too, for local development).
6. **Point Supabase at the live site.** Under **Authentication → URL Configuration**:
   - set **Site URL** to `https://<your-railway-domain>`;
   - add `https://<your-railway-domain>/auth/confirm` to **Redirect URLs**, keeping the localhost entries for development.
7. **Set up real email.** Supabase's built-in email sends only a few messages an hour and is meant for testing. Under **Authentication → Emails → SMTP Settings**, connect a provider such as Resend or Postmark so sign-up confirmations arrive reliably.
8. **Check it on your phone.** Open the Railway URL, sign up, log a food, then use **Share → Add to Home Screen** to install it like an app. HTTPS is automatic, so the barcode camera works.

### Outside the US

A Basic FatSecret key returns US foods only. Premier Free adds other countries through localization. Mention international users when you apply.
