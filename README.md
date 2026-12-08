# Goti

Goti is a Saudi Arabia ride-booking application built with Next.js, TypeScript, Prisma, MongoDB, and MapLibre. This repository contains substantial ride, dispatch, fare, authentication and UI code, but this audit did not establish the full application as production-ready. Treat it as a development project until the checks and integrations below are completed.

## Requirements

- Node.js 24.x (see `package.json`)
- npm
- MongoDB compatible with the Prisma MongoDB connector
- A strong `AUTH_SECRET` for production

## Local setup

```sh
npm ci
cp .env.example .env
# Edit .env and provide DATABASE_URL and AUTH_SECRET
npx prisma db push
npm run db:indexes
npm run dev
```

Use a disposable development database when running migrations or seed/reset scripts. `npm run db:reset` is destructive. Never commit `.env` or database dumps. Generate `AUTH_SECRET` with `openssl rand -base64 48` and use separate credentials for development and production.

## Validation commands

```sh
npm run lint
npx tsc --noEmit
npm run build
npm audit
```

The TypeScript project now includes root-level application modules, not just files below `app/`. Run these commands in an environment with the required Node version, installed dependencies and a configured database. No local execution environment was available during this repository review, so these checks are not reported as passing.

## Runtime and deployment

This application uses server-side code (database access, server actions and session handling). Deploy it to a Next.js Node.js-compatible host with `DATABASE_URL` and `AUTH_SECRET` configured as environment variables. Static export / GitHub Pages cannot host the complete server-backed application; `next.config.ts` no longer requests static export.

The project has Capacitor scripts and configuration, but a production native build needs a server-backed deployment or an explicitly designed offline client architecture. The checked-in Nativize workflow disables the Android job, and no tested APK/AAB or signed iOS build is established by this repository state. Mobile build/signing still needs platform credentials and validation.

## External services and credentials

- **Database:** MongoDB Atlas; configure `DATABASE_URL` and allow network access only as required by the deployment.
- **Maps:** MapLibre plus OpenStreetMap-compatible services. Optional style, routing and geocoding endpoints are documented in `.env.example`. Public community endpoints have availability and usage limits and are not a substitute for a contracted production service.
- **Email, phone OTP and push notifications:** configure a provider and server credentials before relying on delivery. This audit found no configured delivery credentials.
- **Payments/refunds:** no payment gateway or sandbox credentials are configured. Do not collect or store raw card details; enable a supported provider only after a secure server-side integration and sandbox tests.
- **Secrets:** `.env` was sanitized in a recent commit, but it was previously present in repository history. Rotate any credentials that may have appeared there; removal from the current revision does not erase Git history.

## Audit findings and remaining work

### Changes made in this audit

- Removed `output: "export"` and the custom `dist` output directory because they are incompatible with the server-backed Next.js features used by this project.
- Made production session signing require a dedicated strong `AUTH_SECRET`; production no longer derives its authentication signing key from the database URL. Development retains a local-only fallback.
- Changed the default city-to-city advance-booking lead time from 24 hours to 12 hours. Riyadh and hourly defaults remain 2 hours.
- Expanded the TypeScript include patterns to cover root-level TypeScript/JavaScript modules, which were omitted from the previous check scope.

### Not verified or not production-ready

- The active Next.js `app/` directory currently contains only a minimal landing page and layout, while the repository's richer page/layout modules are at the repository root. Those root-level files are not App Router routes. Several modules import `@/components/...` and `@/lib/actions/...` paths that were not present in the repository inventory, so the complete routing/import graph must be reconciled before the product workflow can be called operational.
- The complete application has not been built or type-checked in this environment. Expanding TypeScript coverage may reveal errors that still need correction.
- Booking lead times, authentication workflows, driver assignment, GPS tracking, cancellation/refunds and sandbox payment flows have not been end-to-end tested.
- No production payment integration, email/SMS OTP provider credentials, push provider credentials, native signing keys or Android APK/AAB are established.
- Root-level generated build outputs, Git metadata/sample files and opaque hash-named artifacts are present in the repository inventory. Remove them only after identifying their provenance and confirming they are not required by deployment tooling.

Do not accept real bookings or payments until the route/import structure is corrected, CI checks pass, and identity delivery, payment, dispatch, location and deployment integrations have been tested in staging.
