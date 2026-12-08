# Goti

Goti is a Saudi Arabia ride-booking application built with Next.js, TypeScript, Prisma, MongoDB, and MapLibre. This repository contains an existing application foundation; it is **not yet verified as a production-ready ride-hailing platform**. See the audit notes below before deploying or taking real bookings.

## Requirements

- Node.js 24.x (see `package.json`)
- npm
- MongoDB compatible with the Prisma MongoDB connector
- A strong session signing secret for production

## Local setup

```sh
npm ci
cp .env.example .env
# Edit .env and provide DATABASE_URL and AUTH_SECRET
npx prisma db push
npm run db:indexes
npm run dev
```

Use a disposable development database when running migrations or seed/reset scripts. `npm run db:reset` is destructive. Never commit `.env` or database dumps. Generate `AUTH_SECRET` with `openssl rand -base64 48`. The committed `.env` was sanitized; **rotate any credentials that may have been stored there previously**.

## Available checks

```sh
npm run lint
npx tsc --noEmit
npm run build
npm audit
```

Run checks in an environment with the required Node version and dependencies. A check is not considered passed unless its command completes successfully.

## Environment variables and external services

See `.env.example` for the database and session configuration. MapLibre map styles, OSRM routing, and Photon geocoding are configurable as noted there. No payment gateway, email/OTP delivery provider, Google Maps key, or live notification credentials are supplied by this repository. Do not invent credentials or enable real payments until a supported provider is configured and its webhook/signature and sandbox flows have been tested.

## Deployment cautions / audit findings

- The application uses server-side code (database access, server actions, and session handling), while `next.config.ts` currently sets `output: "export"`. Next.js static export does not provide a production server for those server-side features. Validate the deployment model and remove/conditionally scope static export before expecting a hosted backend to work. A static Capacitor bundle alone cannot replace the backend.
- `.env` had been committed to the repository. It has been scrubbed in this change, but removing it from the latest commit does not erase it from Git history. Rotate any credentials it ever contained and consider a history rewrite if credentials were real.
- Repository inventory includes build outputs and Git metadata/sample files at the root, and the root README was missing. Review and remove generated artifacts/Git internals in a deliberate cleanup; do not delete files until their purpose is confirmed.
- The current `tsconfig.json` includes only `app/**/*.ts(x)`, so `npx tsc --noEmit` does not type-check the many root-level TypeScript modules. Expand the project configuration and resolve resulting errors before treating type checking as complete.
- The repo contains a substantial ride model and UI modules, but this audit has not established that every requested workflow is wired end-to-end. Authentication delivery, driver onboarding/verification, dispatch, GPS sharing, payment/refunds, and production admin controls require integration and end-to-end tests before being advertised as complete.
- The native build workflow disables Android and several packaging jobs; no working APK/AAB or signed iOS build is established by this repository state. Mobile permissions, signing, and store configuration remain deployment work.

## Production readiness

Do not accept real bookings or payments until server deployment, authorization, database access control, real OTP/email delivery, dispatcher workflows, location permissions and server-backed GPS updates, payment sandbox plus refund processing, security checks, and automated flow tests have been completed. Keep test accounts and seed data out of production.
