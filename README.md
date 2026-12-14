# Apex OS

A booking and business management app for a mobile detailing business. It replaces spreadsheets and message threads with one place for customers, vehicles, jobs, invoices and revenue.

**Live demo:** https://apex-os-mehar.vercel.app/
Create an account and the demo seeds sample customers, vehicles and jobs, so you can look around straight away.

![Jobs](docs/screenshots/jobs.png)

## Features

- **Customers and vehicles:** one customer can have several vehicles, each with its own history
- **Job booking:** pick a customer, a vehicle and one or more services; price and duration are copied onto the job, so changing a service later never rewrites old jobs
- **Clash detection:** warns when a new job overlaps another open job on the same day
- **Repeat bookings:** set a job to repeat every N weeks or months; the next booking is created when the job is done and is never dated in the past
- **Week view:** see the week's jobs laid out by day and time
- **Invoices:** generate an invoice for any job
- **Analytics:** revenue chart and this month compared with last month
- **Follow-up reminders:** customers 60 days past their last completed service are flagged, and one click opens a pre-filled email or SMS built from a message template you can edit in Settings
- **Services catalogue and settings:** manage the services you offer, their prices and durations, and the reminder message

| Customer | Analytics |
|---|---|
| ![Customer detail](docs/screenshots/customer.png) | ![Analytics](docs/screenshots/analytics.png) |

## Tech stack

| Area | Tool |
|---|---|
| Front end | React 19, TypeScript, React Router, Vite |
| Backend and database | Supabase (PostgreSQL and Auth) |
| Hosting | Vercel |
| Tests | Vitest |

## Data and security

- Every table has a `user_id` column linked to the authenticated account
- Row-level security policies on all tables make sure users can only read and write their own data
- New accounts are seeded with sample data so the demo works immediately
- No secrets are committed. Configuration lives in `.env` (see `.env.example`); the Supabase anon key is a public client key and the policies above protect the data

## Run locally

Requires Node.js 18 or later and a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/Melall462/apex-os.git
cd apex-os
npm install
cp .env.example .env     # add your Supabase URL and anon key
npm run dev
```

## Tests

```bash
npm test
```

Unit tests cover the date helpers (month-end handling, leap years, the 60-day window) and the job helpers (clash detection, end times, repeat dates, reminder text). They run against a fixed date, so results don't change from day to day.

## Project structure

```
src/
  components/   Pages and UI (Jobs, Customers, Vehicles, Analytics, Invoice, Settings...)
  utils/        Pure helpers for dates and jobs, with unit tests
  types/        TypeScript types for jobs and other records
  lib/          Supabase client
  data/         Data access
```

## Possible improvements

- Scheduled, automatic reminders using a Supabase edge function
- Database-generated IDs instead of client-generated ones
- Tests for the components and the data layer

## About

Built by [Mehar Lall](https://github.com/Melall462), a self-taught developer in Auckland, NZ, to run his own detailing business.