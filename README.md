# RecruitHub — Campus Placement Portal

RecruitHub manages the end-to-end campus recruitment cycle: recruiters publish placement drives with
academic cutoffs (minimum CGPA and eligible branches), students track applications from `Applied` →
`Shortlisted` → `Interview` → `Offered`, and Training & Placement Officers (TPO) monitor
institute-wide placement analytics.

The entire app now runs as a single Next.js 16 application with a Material 3 UI, and every drive,
application and profile is persisted in Neon Postgres so it works online and across deployments.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16 (App Router, RSC + Server Actions), Tailwind CSS v4, shadcn/ui (Base UI primitives), lucide icons, Recharts |
| **Design** | Material 3 light scheme in OKLCH-free hex tokens, self-hosted Google Sans variable font, pill search bar, navigation drawer + mobile bottom nav |
| **Backend** | Next.js Server Actions + Route-less data layer, Zod-free hand validation, Drizzle ORM |
| **Database** | Neon Postgres (`DATABASE_URL` provisioned by the Neon integration) |
| **Auth** | Custom HMAC-SHA256 JWT (RFC 7519) + `crypto.scrypt` password hashing, sessions stored in an `httpOnly` cookie |

---

## Demo Accounts (seeded)

| Role | Email | Password |
|---|---|---|
| Student (CGPA 9.1 · CSE) | `alice@student.edu` | `Student@123` |
| Student (CGPA 7.8 · IT) | `bob@student.edu` | `Student@123` |
| Student (CGPA 6.8 · ECE) | `charlie@student.edu` | `Student@123` |
| Recruiter (Google) | `google@recruiter.com` | `Recruiter@123` |
| Recruiter (Microsoft) | `microsoft@recruiter.com` | `Recruiter@123` |
| Recruiter (Amazon) | `amazon@recruiter.com` | `Recruiter@123` |
| TPO Admin | `admin@college.edu` | `Admin@123` |

Every account is also a **one-click button** on the sign-in screen, so switching personas takes a
single click. Re-seeding with `FORCE_SEED=1 npm run db:seed` restores this exact dataset.

---

## Features by Role

**Students**
- Browse placement drives with a Google-style search bar, filter chips (All / Eligible for me / Open /
  Applied) and live eligibility checks against their CGPA and branch.
- Drive detail dialog with full description, facts and eligibility reasons.
- One-click apply, guarded server-side (open status, deadline, CGPA cutoff, branch match, duplicates).
- Application tracker with a 4-step pipeline and recruiter feedback notes.
- Profile editor (CGPA, branch, skills, résumé link, phone) with an eligibility snapshot.

**Recruiters**
- Dashboard with drive and pipeline stats, searchable drive cards.
- Post / edit drives in a dialog (CTC, min CGPA, branches, location, deadline), close/reopen/delete.
- Per-drive applicant list with student details, status changes (`Applied` → … → `Rejected`) and
  feedback notes that students see immediately.
- Company profile editor.

**TPO Admin**
- Placement overview: placement %, offers, active drives, average/highest/lowest CTC, placement
  progress bar, branch-wise bar chart and application pipeline donut.
- Students table (search + placed filter), all drives table, all applications table with status filters.

---

## Project Structure

```
app/
  layout.tsx                 Google Sans font + metadata + toaster
  globals.css                Material 3 theme tokens (light scheme)
  page.tsx                   role-aware redirect
  login/, register/          auth pages (split layout + one-click demo accounts)
  (app)/                     authenticated shell (side drawer, top bar, mobile nav)
    student/                 drives, applications, profile
    recruiter/               drives, drives/[id], profile
    admin/                   overview, students, drives, applications
actions/                     server actions (auth, drives, applications, profile)
components/                  shell, auth, student, recruiter, admin, shared, ui (shadcn)
lib/
  auth/                      jwt.ts (custom HS256), password.ts (scrypt), session.ts (cookies)
  data/                      Drizzle queries per domain
  db/                        schema.ts + pooled client
  eligibility.ts             single source of truth for CGPA/branch/deadline rules
scripts/seed.mjs             demo data seeder
```

---

## Authentication design

- **Custom JWT** — `lib/auth/jwt.ts` implements HS256 signing and verification with
  `crypto.createHmac` and constant-time `crypto.timingSafeEqual` signature comparison (no JWT library).
- **Passwords** — `lib/auth/password.ts` hashes with `crypto.scryptSync` and a 16-byte random salt,
  compared in constant time.
- **Sessions** — the token lives in an `httpOnly`, `Secure`, `SameSite=None` cookie (`rh_session`),
  valid for 7 days, so it is never readable from JavaScript and survives the preview iframe.
- **Signing secret** — `AUTH_SECRET` env var when set; otherwise a random 48-byte secret is generated
  once and stored in the `app_settings` table so all serverless instances verify the same tokens.
- **Authorization** — every page and server action calls `requireUser(roles?)`; recruiters can only
  read/modify their own drives and applicants, students only their own applications.

---

## Database

Six tables created in Neon Postgres: `users`, `student_profiles`, `recruiter_profiles`, `drives`,
`applications`, `app_settings`. Schema + Drizzle definitions live in `lib/db/schema.ts`.

```bash
npm install
npm run db:seed   # seeds demo accounts/drives/applications (FORCE_SEED=1 to reset)
npm run dev       # http://localhost:3000
```

Environment: `DATABASE_URL` (Neon integration) is required. `AUTH_SECRET` is optional.

---

## Root scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run db:seed` | Seed / reset demo data in Neon |
