# 🌶️ Pepper — TDS end-term prep

An unofficial, student-made, **no-AI** study shelf for the IITM BS *Tools in Data Science* course (Sep 2026 term),
built to prep for the in-person end term on **10 January 2027**.

Every graded assignment and project lives on a game-case shelf. Each week has:

- **An explainer** — every core concept in plain words *and* technically, with an interactive picture, key terms and mini-quizzes.
- **Learning outcomes** — what doing that week's assignment was supposed to teach you.
- **Every GA question on its own page** — the ask, what it was really testing, how to think about it, the traps, and the end-term angle.
- **A practice paper** — end-term style (scenario MCQs, MSQs, numeric, written), one question per page, answer key at the end.
- **Notes everywhere** — private by default, optionally shared as public tips for classmates.
- **Broken keyboard mode** — rehearse typing written answers on an on-screen keyboard, like many students had to last term.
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

Exactly three things per student, in the Postgres database:

1. the DS **email** address (to know it's you),
2. a **display name** (from Google, editable — shown top-right and on tips you share),
3. your **notes** and **progress**.

No profile photos, Google IDs, analytics or tracking cookies. The only cookie is the sign-in session. Theme and broken
keyboard preferences stay in the browser. Students can download their data or **delete their account** (everything,
including public tips) from the Profile page.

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
3. If a concept needs an interactive picture, add a component in `components/visuals/` and map it in `index.tsx`.
4. Run `npm run check:content`.
