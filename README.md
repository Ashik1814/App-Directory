# APKDeck

Android app and utility directory built with Next.js 15, TypeScript, Tailwind CSS 3 and Prisma 6.

## Quick start

Requires Node.js 18.18+ (20 or 22 recommended) and npm.

```bash
cp .env.example .env        # set ADMIN_PASSWORD and SESSION_SECRET
npm install
npm run db:reset            # creates prisma/dev.db, migrates and seeds
npm run dev                 # http://localhost:3000
```

Sign in at `/admin` with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`. To keep an existing database, use `npm run db:migrate` and `npm run db:seed` instead of `db:reset`. Seeds upsert by slug; `npx tsx prisma/seed.ts --dry-run` checks the data without writing.

## Environment

Copy `.env.example` to `.env`. Set `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET` and the `NEXT_PUBLIC_*` values. `EDITOR_EMAIL` / `EDITOR_PASSWORD` add an optional editor account; `ALLOW_INSECURE_COOKIES=true` is only for plain HTTP previews.

## Routes and features

- Public: `/`, `/apps`, `/games`, `/categories`, `/category/[slug]`, `/apps/[slug]`, `/apps/[slug]/download`, `/search`, `/api/search`, plus `/about`, `/contact`, `/privacy-policy`, `/terms`, `/dmca`.
- Admin at `/admin`: manage apps, versions, categories and publish flags. Admin and editor roles; changes go through Server Actions and revalidate the affected pages.
- SEO: metadata, JSON-LD, `/sitemap.xml` and `/robots.txt`.

## Data

SQLite locally, with lists stored as JSON strings. To switch to Supabase PostgreSQL, change the provider in `prisma/schema.prisma`, use the new connection string and recreate the migrations (the committed ones are SQLite SQL).

The sample apps are fictional, download links use `example.com` / `example.org` and the icons and screenshots are generated SVGs in `public/icons` and `public/screenshots`. Replace the links and artwork through the admin panel before going live.
