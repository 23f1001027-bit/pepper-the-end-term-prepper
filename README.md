# 🌶️ Pepper — TDS end-term prep

An unofficial study shelf for the IITM BS *Tools in Data Science* course (Sep 2026 term), built to prep for the
in-person end term on **10 January 2027**. Concept and design by a student; code and content written by Claude, an AI.

- **The shelf** (`/shelf`): one game case per week, with an explainer (plain words, an interactive picture, quick checks, sources) and a short MCQ/MSQ practice paper.
- **Reflections** (`/reflections`): every GA, project and ROE question as a one-line summary with space for your own notes.
- **End-term practice** (`/end-term`): three scenario papers (30 questions, 39 marks) in practice mode or as a 90-minute timed exam, with a breakdown, reasons and sources at the end.
- **Notes everywhere**: autosaved as you type (up to 500 words each), private by default, optionally shared as tips for classmates.
- **Broken keyboard mode**: rehearse with an on-screen keyboard only.
- **Guests save nothing.** Signing in with a DS account keeps notes, answers and progress.
- Progress bars, a Scoville-scale heat level, achievements, a countdown, light & dark mode.

> ⚠️ **Not official.** The practice questions are AI-generated for self-practice and may contain mistakes. Classmates'
> tips are subjective. Verify anything you doubt yourself — docs, a terminal, a textbook. Don't ask AI again.

---

## Deploying to Vercel (about 15 minutes, no coding needed)

You need three things: the **Vercel project**, a **Postgres database** and a **Google sign-in client**.

### 1. Import the repo into Vercel

1. Go to <https://vercel.com/new>, sign in with GitHub, and import `pepper-the-end-term-prepper`.
2. Framework preset: **Next.js** (auto-detected). Don't deploy yet — or let the first deploy fail; we'll add settings next.

### 2. Add a Postgres database (free)

1. In the Vercel project → **Storage** → **Create Database** → **Neon (Postgres)** → free plan → connect it to this project.
2. This adds `DATABASE_URL` (and `POSTGRES_URL`) to the project automatically. Pepper creates its tables on first use.

### 3. Create the Google sign-in client

1. Open <https://console.cloud.google.com/apis/credentials> (any Google account works — a personal one is fine).
2. **Create project** → name it `Pepper`.
3. **OAuth consent screen** → User type **External** → app name `Pepper`, your email as support/developer email → Save.
   Scopes: leave default (`email`, `profile`, `openid`). Then **Publish app** (it only asks for basic profile info, so no review is needed).
4. **Credentials** → **Create credentials** → **OAuth client ID** → *Web application*.
   - Authorised JavaScript origin: `https://YOUR-SITE.vercel.app`
   - Authorised redirect URI: `https://YOUR-SITE.vercel.app/api/auth/callback/google`
5. Copy the **Client ID** and **Client secret**.

### 4. Set environment variables in Vercel

Project → **Settings** → **Environment Variables**:

| Name | Value |
| --- | --- |
| `AUTH_SECRET` | a random string — run `npx auth secret` or `openssl rand -base64 32` |
| `AUTH_GOOGLE_ID` | the Client ID from step 3 |
| `AUTH_GOOGLE_SECRET` | the Client secret from step 3 |
| `ALLOWED_EMAIL_DOMAIN` | `ds.study.iitm.ac.in` (this is also the default) |
| `DATABASE_URL` | added automatically by step 2 |

Then **Deployments** → **Redeploy**. Done — share the link with your classmates.

> If you add a custom domain later, add its origin and `/api/auth/callback/google` redirect to the Google client too.

### Who can sign in?

Only Google accounts on `@ds.study.iitm.ac.in`. Pepper checks this **on the server** (verified email + Google Workspace
domain), not just in the Google account picker.

---

## Privacy — what Pepper stores

Exactly four things per student, in the Postgres database:

1. the DS **email** address (to know it's you),
2. a **display name** (picked once on the first visit, unique, never changed — shown top-right and on tips you share),
3. your **notes** and **progress**,
4. your **thumbs up / down** on classmates' tips (only totals are ever shown).

No profile photos, Google IDs or tracking cookies. Visits are counted anonymously with Vercel Web Analytics (cookieless, not linked to
accounts); `/admin/stats` shows totals worked out from the data above. The only cookie is the sign-in session. Theme and broken
keyboard preferences stay in the browser. Students can download their data or **delete their account** (everything,
including public tips) from the Profile page.

---

## Running it

Three private pages, for the accounts listed in `PEPPER_ADMIN_EMAILS` (comma-separated): `/admin/reports`, `/admin/stats` and `/admin/database`.

- **Visit counts:** turn on Web Analytics in the Vercel project's Analytics tab, then redeploy.
- **Email alerts for reports and feedback:** make a free [Resend](https://resend.com) account *with the address that should get the alerts* (without a domain of your own, Resend only delivers there). Set `RESEND_API_KEY` and `PEPPER_NOTIFY_EMAIL` in Vercel, redeploy, then press "Send a test email" on `/admin/reports`. Alerts link to the report; they don't contain what was written.

---

## Staying inside Neon's free plan

The free plan pauses a database after 100 compute hours or 5 GB sent in a month (nothing is deleted). Pepper guards against that:

- **It counts.** `meter` holds an estimate of compute and data sent. See it at `/admin/database` (admins only), and type in Neon's own numbers if they differ.
- **It asks for less.** Browsers keep a copy and only fetch what changed; shared tips come from Vercel's cache, not the database.
- **Shared save times.** Saves wait on the student's device and go out together every 15 minutes, so the database can sleep in between. If use runs ahead of what's left (`lib/budget.ts`), that becomes 30 or 60 minutes; from 8 January, saves are instant again if there's enough left.
- **If the database is paused anyway**, signed-in students keep working from the copy in their browser and it's sent once the database is back.

Set the compute's maximum size to **0.25 CU** in Neon, which is what the estimate assumes. After upgrading the plan, set `PEPPER_COMPUTE_LIMIT` (compute hours a month, default 100) in Vercel.

---

## Running locally

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev
```

For local testing without Google, set `PEPPER_DEV_LOGIN=1` in `.env.local` to get a dev sign-in form. It is ignored in
production builds and on Vercel.

```bash
npm run check:content   # validates every week's content (answer keys, ids, references)
npm run typecheck
npm run build
```

## Adding a new week

1. Create `content/<slug>/` with `concepts.ts`, `ga-questions.ts`, `practice.ts` and `index.ts` (copy `content/ga0`).
2. Register it in `content/registry.ts` (`CONTENT`) and flip that shelf item's `status` to `"available"`.
3. Add its sources to `content/sources.ts` (the content check fails without them).
4. If a concept needs an interactive picture, add a component in `components/visuals/` and map it in `index.tsx`.
5. Run `npm run gen` (titles the browser needs) and `npm run check:content`.
