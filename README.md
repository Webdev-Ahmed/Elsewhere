# Elsewhere

An archive for fictional worlds. Each world has places, people, events and lore that link to one another, so readers explore by following connections.

## Stack

- Next.js 16 (App Router, Cache Components) with React 19 and TypeScript
- Tailwind CSS 4
- Motion for animation (`motion/react`, used only in client components)
- Shippori Mincho and Zen Kaku Gothic New, self-hosted through Fontsource, so Japanese text renders properly

## Running locally

```bash
bun install
bun run dev
```

Open `http://localhost:3000`.

```bash
bun run build   # production build
bun run start   # serve the production build
bun run lint
```

## Structure

```
src/
  app/          Routes, the root layout and globals.css (design tokens and paper texture)
  components/   Header, footer, logo and the animated tanzaku strips
  lib/          Plain data and helpers (the five archive sections)
```

## Design

- **Paper:** the page is washi grey. The texture is layered SVG noise in `globals.css` (fine tooth, soft cloudiness, short pale fibres), so there are no image files. Content sits on lighter sheets (`.sheet`).
- **Accent:** one dusk gradient (indigo, wisteria, rose, defined as `--dusk`), used sparingly.
- **Type:** Shippori Mincho for headings and archive prose, Zen Kaku Gothic New for interface text.
- **Motion:** one moment of animation, the tanzaku hanging into place on the home page. It becomes a plain fade for visitors who prefer reduced motion.

## Cache Components

`next.config.ts` enables Cache Components and Partial Prefetching, which Next.js plans to turn on by default in its next major release. Data is dynamic by default, so anything that reads cookies or other request data must sit inside a `<Suspense>` boundary or be cached with `"use cache"`. The docs for this Next.js version are in `node_modules/next/dist/docs`.

## Accounts

Sign up, sign in and sign out live in `src/app/actions/auth.ts`, with the logic under `src/lib/auth/`.

- Passwords are hashed with bcrypt (`bcryptjs`, pure JavaScript, cost 12).
- Sessions are stored in the database. The cookie holds a random token and only its SHA-256 hash is stored, so a leaked database can't be used to sign in. The cookie is `httpOnly`, `SameSite=Lax`, and `Secure` in production.
- Input is validated with Zod (`src/lib/auth/schemas.ts`).
- Not built yet: rate limiting on sign-in, email verification, password reset.

### First run

```powershell
bun install            # also runs prisma generate
copy .env.example .env
bun run db:migrate     # creates dev.db
bun run dev
```

## Worlds

A signed-in user can start a world at `/new`, see their worlds at `/worlds`, and open one at `/username/world-slug`. Private worlds (the default) look like a 404 to everyone but their owner. The folder-and-paper look is the `Folder` component and the `.folder-*` and `.paper` rules in `globals.css`.

After pulling this change, run `bun run db:migrate` to add the `World` table.

## Opening a world

Clicking a world on "Your worlds" grows its folder to full size with GSAP
(`src/components/worlds/WorldOpener.tsx`). The world's page sits underneath and its
folder ends at the bottom edge of the screen, so the two line up exactly. Plain
clicks only: modified clicks and reduced-motion visitors navigate normally.

## Account page

`/account` (linked from your username in the header) shows your details and lets you
change your password, sign out other devices, or delete the account and its worlds.
Changing the password signs out every other device. Deleting asks for your username
and password. Not built yet: changing username or email, email verification, password
reset and rate limiting on password checks.

## Entries

A world's folder has tabs for Places, People, Events and Lore. Each entry has a
title, a slug that never changes after creation, and plain-text body. The owner
writes in an editor that autosaves (and on Ctrl/Cmd+S). Run `bun run db:migrate`
to add the `Entry` table. Not built yet: `[[` links, backlinks, the timeline.

## Deploying to Vercel

Vercel can't keep a SQLite file, so production uses a hosted libSQL database (Turso).
The app already talks to libSQL; only the address changes.

1. Create the database: `turso db create elsewhere`, then `turso db show elsewhere --url`
   and `turso db tokens create elsewhere`.
2. Create its tables once from your machine (PowerShell):
   `$env:DATABASE_URL="libsql://..."; $env:DATABASE_AUTH_TOKEN="..."; bun run db:migrate:remote`
   Run it again after every new migration; it skips the ones already applied.
3. Push the project to GitHub and import it in Vercel. The defaults work (`bun run build`).
4. In Vercel, add the environment variables `DATABASE_URL` and `DATABASE_AUTH_TOKEN`.
5. Deploy. Sessions are cookies marked Secure in production, so use the https address.
