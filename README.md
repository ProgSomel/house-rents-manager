# House Rents Manager

A full-stack Next.js app for managing rental houses: rooms, monthly rent, electricity
usage/billing, garbage bills, dues, and per-month expenses with itemized transactions.

## Stack

- **Next.js 16** (App Router, TypeScript)
- **Prisma + PostgreSQL** for the database
- **NextAuth (Auth.js) v5** with a credentials (email/password) provider
- **Tailwind CSS + shadcn/ui** (Base UI primitives) for the interface
- **react-hook-form + zod** for form validation, **SWR** for client-side data fetching

## Getting started

```bash
npm install
cp .env.example .env        # set DATABASE_URL to a Postgres connection string,
                             # and NEXTAUTH_SECRET (openssl rand -base64 32)
npx prisma migrate dev      # applies the schema
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), register an account, and start
adding houses.

## Deployment (Vercel)

1. Push this repo to GitHub and import it into Vercel.
2. Add a Postgres database (Vercel Storage tab → Create Database → Postgres,
   or bring your own from Neon/Supabase) and connect it to the project — this
   sets `DATABASE_URL` automatically.
3. Set `NEXTAUTH_SECRET` (a fresh `openssl rand -base64 32`) and `NEXTAUTH_URL`
   (your production URL) as project environment variables.
4. Deploy. `npm run build` runs `prisma generate && prisma migrate deploy` before
   `next build`, so schema migrations apply automatically on every deploy.

## Data model

- **House** — name, address, electricity rate per unit; owned by a user.
- **Room** — belongs to a house; has a base rent.
- **RoomMonth** — a room's record for one calendar month: rent amount, previous/current
  electricity meter units, garbage bill, carried-over due amount, and amount paid.
  Unit usage, the electricity bill, and the total payable amount are derived (not
  stored) in [`src/lib/calculations.ts`](src/lib/calculations.ts):
  - `unitUsage = currentUnits − previousUnits`
  - `electricityBill = unitUsage × house.electricityRatePerUnit`
  - `totalPayable = rent + electricityBill + garbageBill + dueAmount − paidAmount`
  - A month's `totalPayable` is suggested as the *next* month's `dueAmount`.
- **HouseMonth** — a house's expense sheet for one calendar month.
- **Expense** — a named expense (with an optional note) under a house-month.
- **Transaction** — an individual amount recorded under an expense.

## Project structure

- `src/app/(dashboard)` — protected pages: the house list, a house's detail page
  (rooms, monthly summary, expenses), and a room's detail page (monthly record +
  history).
- `src/app/(login|register)` — auth pages.
- `src/app/api/**` — REST-style route handlers backing every page; each one
  re-checks the session and verifies the requested resource belongs to the
  signed-in user before reading or writing.
- `src/lib/` — Prisma client, auth config, validation schemas, calculation
  helpers, and small API/fetch utilities shared by the client and server.
- `src/components/` — feature components grouped by domain (`houses`, `rooms`,
  `room-month`, `expenses`, `auth`, `shared`, `layout`) plus generated
  `components/ui` primitives from shadcn/ui.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npx prisma studio` — browse the database
- `npx prisma migrate dev --name <name>` — create a new migration after editing
  `prisma/schema.prisma`
