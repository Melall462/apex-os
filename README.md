# Apex OS

A booking and business management app for a mobile detailing business: customers, vehicles, jobs, invoices and follow-up reminders in one place.

I run a mobile detailing business in Auckland and built this to manage my own bookings, customers, invoices and follow-ups. It's a working app, not a tutorial project.

**Live demo:** https://apex-os-mehar.vercel.app/ (create an account and it fills with sample data)

![Jobs](docs/screenshots/jobs.png)

## Features

- **Customers and vehicles:** one customer can have several vehicles
- **Job booking:** choose a customer, vehicle and services; prices and durations are copied onto the job, so later price changes never rewrite old jobs
- **Clash detection and week view:** warns when a new job overlaps another open one
- **Repeat bookings:** repeat every N weeks or months; the next booking is never dated in the past
- **Invoices:** generate an invoice for any job, with print or save as PDF
- **Analytics:** revenue over time and this month compared with last
- **Follow-up reminders:** vehicles not detailed in 60 days are listed, and one click opens a pre-filled text or email from a template set in Settings

| Customers | Invoice |
|---|---|
| ![Customers](docs/screenshots/customer.png) | ![Invoice](docs/screenshots/invoice.png) |

| Analytics | Reminders |
|---|---|
| ![Analytics](docs/screenshots/analytics.png) | ![Vehicles due for a detail](docs/screenshots/reminders.png) |

## Tech stack

React 19, TypeScript, React Router and Vite on the front end; Supabase (PostgreSQL and Auth) for data and sign-in; Vercel for hosting; Vitest for tests.

## Data and security

- Every table has a `user_id` linked to the signed-in account
- Row-level security policies on all tables mean users can only read and write their own data
- New accounts are seeded with sample data
- No secrets are committed; configuration lives in `.env` (see `.env.example`)

## Run locally

Requires Node.js 18+ and a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/Melall462/apex-os.git
cd apex-os
npm install
cp .env.example .env   # add your Supabase URL and anon key
npm run dev
```

## Tests

```bash
npm test
```

Unit tests cover the date and job helpers (month-end and leap years, the 60-day window, clash detection, repeat dates, reminder text) against a fixed date.

## Possible improvements

- Scheduled, automatic reminders using a Supabase edge function
- Database-generated IDs instead of client-generated ones
- Tests for components and the data layer

---

Built by [Mehar Lall](https://github.com/Melall462), a self-taught developer in Auckland, NZ, to run his own detailing business.
