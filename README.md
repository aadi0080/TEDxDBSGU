# TEDxDBSGU — Official Event Website & Admin System

A cinematic, single-page public website plus a private, authenticated content management system at `/admin`.

## What is implemented

**Public site** — sticky responsive navigation, cinematic hero, editorial About, speaker showcase with detail modals, event experience, timeline schedule, filterable gallery with lightbox, department-wise team, sponsor tiers + marquee, live ticket pricing, registration flow, contact section and footer.

**Admin console (`/admin`)** — separate interface, not linked from the public site. Includes dashboard analytics, homepage management, CRUD for speakers/events/schedule/team/sponsors/gallery/tickets, registration management with search/filters/CSV export, website settings, social links, SEO, admin-user management with roles, image uploads with previews, toasts and confirmation dialogs.

**Backend** — Express API with:
- bcrypt-hashed passwords and httpOnly signed JWT sessions
- role-based authorization (`owner`, `admin`, `editor`)
- protected admin routes and rate-limited login/password reset
- server-side ticket price calculation (never trusted from the browser)
- registration validation, duplicate and capacity protection
- real Razorpay order creation + HMAC signature verification when credentials are configured
- no fake payment success: registrations stay `awaiting_payment` until verified
- local JSON database with atomic writes and uploaded-image storage

**Supabase production schema** — `supabase/migrations/0001_init.sql` contains the PostgreSQL tables, indexes, Row Level Security policies and a `create_registration()` security-definer function which prices orders inside the database. Run it in your Supabase project before deploying against Supabase.

## Quick start

```bash
cd tedxdbsgu
npm install
cp .env.example .env       # Windows: copy .env.example .env
npm run dev
```

- Public site: http://localhost:5173/
- Admin: http://localhost:5173/admin
- API: http://localhost:4000/api/health

On first API startup a random administrator password is generated (no credential is hardcoded). It is printed in the server console and written to `server/data/INITIAL_ADMIN_CREDENTIALS.txt`. Sign in with that email/password and change it later from **Website settings**.

To choose your own initial credentials, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` **before** the first startup.

### Production

```bash
set NODE_ENV=production     # Windows PowerShell: $env:NODE_ENV="production"
npm run build
npm start
```

Set `JWT_SECRET` to a long random value in production. The app is then served by the same Express process from `dist/`.

## Environment variables

See `.env.example`. Important ones:

| Variable | Purpose |
| --- | --- |
| `JWT_SECRET` | Signs admin sessions. Required in production. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional first-run admin bootstrap. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Enable real Razorpay checkout. Leave blank until approved. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY` | Production Supabase deployment. Never prefix secrets with `VITE_`. |
| `VITE_API_BASE_URL` | Public API base path (defaults to `/api`). |

No secret is sent to the browser. The only public payment value is the Razorpay **key id**, which is safe to expose.

## Payment behaviour

- Without Razorpay credentials: registration is saved, marked `awaiting_payment`, and the user is told payments are not configured. No success is simulated.
- With credentials: the server creates the order using the stored ticket price, the browser opens Razorpay Checkout, and the server verifies the HMAC signature before marking the registration `paid`.
- The amount paid is stored on the registration, so later ticket price changes do not alter historical orders.

## Placeholder policy

No real speakers, sponsors, dates or contact details are invented. Every empty content slot renders a clearly labelled placeholder, and everything is editable from the admin dashboard. Uploaded images are stored in `server/uploads/` in local mode and can be moved to Supabase Storage in production.

## Project structure

```
src/
  components/   public website sections + shared UI
  admin/        login, layout, dashboard and all managers
  lib/          API client, content hook, helpers
  App.jsx       /admin/* and public routes
server/
  index.js      Express API and all protected routes
  auth.js       sessions, roles, reset tokens
  store.js      data store, defaults, bootstrap
  data/         local database (git-ignored)
  uploads/      uploaded images (git-ignored)
supabase/
  migrations/0001_init.sql
```

## Notes

- `npm run check` validates the server syntax; `npm run build` validates the frontend bundle.
- Supabase env vars are documented but the active running backend in this repository is the local Express API, which is fully functional and tested. To switch to Supabase as the primary store, apply the migration and adapt `server/store.js` to use the Supabase service-role client; the RLS policies already restrict anon reads to published content.
# TEDxDBSGU
