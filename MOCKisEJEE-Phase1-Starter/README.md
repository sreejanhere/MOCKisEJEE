# MOCKisEJEE — JEE 2027 Preparation

Phase 1 starter for a free, public JEE Main + JEE Advanced preparation platform.

## Included in Phase 1

- Next.js + TypeScript application
- Responsive landing page with light/dark-ready design direction
- Supabase email/password registration and sign-in
- Email confirmation callback
- Protected student dashboard
- Sign out
- Supabase profile table and row-level security SQL

The mock-test engine, PYQ bank, paper generator and analytics are intentionally not represented as complete yet. They are later phases.

## Requirements

- Node.js 20.9 or newer
- npm
- A Supabase project
- Git and a GitHub account

## Run locally

```bash
npm install
cp .env.example .env.local
```

Add your Supabase Project URL and anon/public key to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Then run:

```bash
npm run dev
```

Open http://localhost:3000.

## Configure Supabase

1. Create a project at https://supabase.com.
2. Open Project Settings → API and copy the Project URL and anon/public key.
3. Add them to `.env.local`.
4. Open Authentication → URL Configuration.
5. Set Site URL to `http://localhost:3000` for local development.
6. Add `http://localhost:3000/auth/callback` to Redirect URLs.
7. Open SQL Editor and run `supabase/schema.sql`.
8. For production, add your deployed domain and `https://YOUR_DOMAIN/auth/callback` to the allowed redirect URLs.

Do not put the Supabase service-role key in a browser-exposed environment variable. This app only uses the anon/public key in the client.

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial MOCKisEJEE Phase 1"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mockisejee.git
git push -u origin main
```

Create the empty repository on GitHub first. Do not commit `.env.local`.

## Deploy

1. Import the GitHub repository into Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as Vercel environment variables.
3. Deploy.
4. In Supabase URL Configuration, set the production Site URL and add the production callback URL.
5. Test signup, email confirmation, sign-in, dashboard protection and sign-out on the live domain.

## Phase 1 completion checklist

- [ ] Supabase project connected
- [ ] Profile SQL executed
- [ ] Signup email confirmation tested
- [ ] Sign-in and sign-out tested
- [ ] GitHub repository pushed
- [ ] Vercel deployment tested
- [ ] Production redirect URLs configured

## Planned next phases

- Phase 2: verified official PYQ ingestion and question-bank administration
- Phase 3: CBT exam interface and server-side evaluation
- Phase 4: Main and Advanced blueprint-driven paper generation
- Phase 5: analytics, history and mistake notebook
