# WhereIsIt - Inventory Management App

A full-stack inventory management application built with **Next.js (App Router)** and **Prisma**. It uses **Server Actions** for data mutations and connects to **PostgreSQL** in production (deployed on Vercel).

## Features

- View and manage inventory items across different locations.
- Create, edit, and update item details using Next.js Server Actions.
- Location selection helpers and unique ID generation utilities.
- Database seeding script for populating initial inventory records.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org) (App Router)
- **ORM:** [Prisma](https://www.prisma.io)
- **Database:** PostgreSQL (production on Vercel) / SQLite (initial local setup)
- **Styling:** CSS Modules (`page.module.css`) and global styles (`globals.css`)
- **Fonts:** `Geist` via `next/font`

## Application Routes

The project uses the Next.js App Router (`app/` directory):

| Route | File | Description |
| :--- | :--- | :--- |
| `/` | `app/page.js` | Home page / main entry point of the application. |
| `/inventory` | `app/inventory/page.js` | Displays the inventory list and item overview. |
| `/items/[id]/edit` | `app/items/[id]/edit/page.js` | Dynamic route for editing a specific inventory item by its ID. |

## Project Structure

```text
├── app/
│   ├── actions.js               # Next.js Server Actions for database mutations
│   ├── globals.css              # Global stylesheet
│   ├── layout.js                # Root layout wrapper
│   ├── location-select.js       # Location selector component
│   ├── page.js                  # Home page (/)
│   ├── page.module.css          # Scoped styles for the home page
│   ├── inventory/
│   │   └── page.js              # Inventory listing page (/inventory)
│   └── items/
│       └── [id]/
│           └── edit/
│               └── page.js      # Edit item page (/items/[id]/edit)
├── lib/
│   ├── ids.js                   # ID generation helpers
│   ├── locations.js             # Location data/utilities
│   └── prisma.js                # Prisma Client singleton instance
├── prisma/
│   └── schema.prisma            # Prisma database schema
├── scripts/
│   └── seed.mjs                 # Database seed script
├── next.config.mjs              # Next.js configuration
└── package.json                 # Dependencies and npm scripts
```

## Getting Started

First, install dependencies and run the development server:

```bash
npm install
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Deployment (Vercel + PostgreSQL)

Because Vercel runs Next.js on serverless functions with a read-only, ephemeral filesystem, the app uses a hosted **PostgreSQL** database in production instead of the local SQLite file (`prisma/inventory.db`).

### 1. Provision a PostgreSQL Database on Vercel

1. Open your project in the **Vercel Dashboard**.
2. Go to the **Storage** tab → **Create Database**, and select a PostgreSQL provider (e.g., Neon).
3. Connect the database to your project. Vercel will automatically generate environment variables including `DATABASE_URL_POOLED`, `POSTGRES_URL`, and `PRISMA_DATABASE_URL`.

### 2. Configure Environment Variables

1. In your Vercel project, go to **Settings → Environment Variables**.
2. Copy the value of **`DATABASE_URL_POOLED`** (starts with `postgres://` or `postgresql://`).
   > **Note:** Avoid using `PRISMA_DATABASE_URL` for this setup, as `prisma+postgres://` requires Prisma Accelerate.
3. Add a new environment variable in Vercel:
   - **Key:** `DATABASE_URL`
   - **Value:** _(paste the `DATABASE_URL_POOLED` value)_
   - **Environments:** Production (and Preview/Development if needed)
4. Add the same `DATABASE_URL` to your local `.env` file (ensure `.env` is listed in `.gitignore`):
   ```env
   DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
   ```

### 3. Update Prisma & Build Configuration

1. In `prisma/schema.prisma`, make sure the datasource provider is set to `postgresql`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

```

2. Remove any old SQLite migrations inside `prisma/migrations/` if present.
3. In `package.json`, ensure the Prisma Client is generated during every Vercel build:

```json
"scripts": {
  "build": "prisma generate && next build"
}

```

### 4. Push the Schema & Seed the Database

Run the following commands locally (with `DATABASE_URL` in your `.env` pointing to your Vercel Postgres instance):

```bash
# Generate the Prisma Client
npx prisma generate

# Push the schema to create the tables in PostgreSQL
npx prisma db push

# Populate the database with initial seed data
node scripts/seed.mjs

```

### 5. Deploy to Vercel

Commit and push your changes (`prisma/schema.prisma` and `package.json`) to GitHub to trigger a fresh Vercel deployment:

```bash
git add .
git commit -m "Configure PostgreSQL and Prisma for Vercel deployment"
git push

```

Once the deployment status is **Ready**, your app will be live and connected to PostgreSQL. If you ever change environment variables manually in the Vercel dashboard without pushing code, trigger a redeploy via **Deployments → [Latest] → `...` → Redeploy**.