# IGNITE Technical & Innovation Club Platform

**"Ignite ideas. Build the future."**  
**Institution:** Government Engineering College, Jamui, Bihar, India.

A full-stack community management platform, public digital ecosystem, member portal, and Super Admin CMS built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Prisma ORM, and Argon2id authentication.

---

## Core Modules

- **Public Digital Ecosystem**: Homepage, About, Events Explorer & Event Details (`/events/[slug]`), Projects Showcase (`/projects/[slug]`), Learning Hub (`/learning-hub/[slug]`), Team Directory, Visual Gallery with Lightbox, Coding & Contribution Leaderboard, Contact Form, Join Page, SEO (`sitemap.xml`, `robots.txt`).
- **Authentication & Security**: Argon2id password hashing, HMAC-signed HTTP-only revocable database sessions, rate limiting, CSRF origin verification, email verification & password reset flows, magic-byte validated file uploads, and immutable audit logs.
- **Role-Based Access Control (RBAC)**: `SUPER_ADMIN`, `ADMIN`, `FACULTY_COORDINATOR`, `TEAM_LEADER`, `MEMBER`, and `GUEST` enforced server-side across APIs and layouts.
- **Member Portal (`/dashboard/*`)**: Profile editor, event registration history & confirmation passes, project submissions & status tracking, learning roadmap progress, notifications center, certificates, and security settings.
- **Super Admin Portal & CMS (`/admin/*`)**: Live Website Settings, Homepage & About Page CMS (Draft / Preview / Publish / Unpublish), Events & CSV Participant Export, Members & Roles, Team Manager, Project Moderation, Learning Hub Manager, Gallery Manager, Announcements, Contact Inbox, Leaderboard Awards, Analytics, and Audit Logs.

---

## Local Development Setup

### 1. Environment Variables
Copy `.env.example` to `.env` and configure the required values:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` — `file:./dev.db` for local SQLite development, or your PostgreSQL connection string for production.
- `AUTH_SECRET` — Strong random string (at least 32 characters) for signing session cookies.
- `INITIAL_ADMIN_EMAIL` — `shivamjais.op09@gmail.com`
- `INITIAL_ADMIN_PASSWORD` — Strong initial password for the bootstrapped `SUPER_ADMIN` account (minimum 12 characters). Never commit `.env` or hardcode passwords.

### 2. Install & Initialize Database

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
```

The seed script is idempotent:
- It creates all roles, permissions, categories, default CMS content, and starter sample records.
- It bootstraps the initial `SUPER_ADMIN` (`shivamjais.op09@gmail.com`) only if the account does not exist yet, and sets `mustChangePassword = true` for first login.
- Subsequent `npm run db:seed` runs will **never** overwrite an existing admin password.

### 3. Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`.

### 4. Typecheck, Production Build & End-to-End Verification

```bash
npm run typecheck
npm run build
npm run test:e2e
```

---

## PostgreSQL & Production Deployment (Vercel + Supabase/Neon)

Local development uses SQLite (`prisma/schema.prisma`) when no local PostgreSQL server is installed. For production deployment on Vercel with PostgreSQL:

1. Copy `prisma/schema.postgresql.prisma` over `prisma/schema.prisma`.
2. Set `DATABASE_URL` to your PostgreSQL connection string (e.g., Supabase, Neon, or Vercel Postgres).
3. Run `npx prisma migrate deploy` (or `npx prisma db push`) and `npm run db:seed` once with `INITIAL_ADMIN_PASSWORD` set in your deployment environment.
4. Remove `INITIAL_ADMIN_PASSWORD` after initial bootstrap if desired, and change the admin password on first login.

### Optional External Credentials
- **Email Delivery (Resend)**: Set `RESEND_API_KEY` and `EMAIL_FROM` to enable verification emails, password reset emails, and admin invitation emails.
- **Cloud Object Storage (Supabase Storage)**: Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET` if deploying to read-only serverless filesystems where local `/public/uploads` is ephemeral.
