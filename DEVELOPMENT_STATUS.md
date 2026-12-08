# GOTI development notes

## Repository audit and implementation status

The checked-in code is a Next.js 16 / React 19 TypeScript server application using Prisma 6 with MongoDB, signed HTTP-only JWT session cookies, bcrypt password hashes, and MapLibre/OpenStreetMap. The Capacitor configuration identifies the native app as `app.lovable.goti` and names `dist` as its web directory. The repository has an extensive set of pre-existing booking, dispatch, fare, map, driver onboarding, admin, and ride UI/domain modules at the repository root, but the active `app/` route tree currently contains only the starter home and layout. Many of the root modules import `@/components/...` and `@/lib/actions/...` modules whose corresponding source directories are not present in the tracked tree. Thus those modules cannot be treated as a verified, runnable production product merely because they exist in the repository.

This change is a first, deliberately bounded implementation phase: the active homepage is now wired to a role-specific account entry point; customer/driver registration and sign-in use server APIs and database-backed accounts; driver registration starts offline and unverified; and an environment-secret-based first-admin setup script is supplied. This is not a claim that the full end-to-end ride service is complete or production-ready. Review the roadmap and remaining external dependencies below before accepting real bookings or payments.

## Local setup

Requirements: Node.js 24.x, npm, and MongoDB Atlas (Prisma's MongoDB connector).

```sh
npm ci
cp .env.example .env
# Set DATABASE_URL and a random AUTH_SECRET (at least 32 characters).
npx prisma db push
npm run db:indexes
npm run dev
```

Generate the session key with `openssl rand -base64 48`. Never commit `.env` or use a production database for destructive development commands.

## Account flows

- Customer: choose **Ride as a customer**, create an account with an international phone number, then sign in with email/password.
- Driver: choose **Drive with GOTI**; the Saudi `+966` mobile number is validated and the initial profile is `DRAFT`/`OFFLINE`. The driver must complete application details and document uploads and receive administrator approval before becoming eligible for dispatch. This change does not implement those remaining application/upload screens.
- Administrator: configure `INITIAL_ADMIN_PASSWORD` as a deployment secret and run `npx tsx scripts/create-admin.ts` once against the intended database. The script creates `info@goti.site` as an administrator with a bcrypt hash and a forced-password-change flag; it refuses to elevate an existing customer/driver and will not reset an existing admin password. The hidden footer sign-in link selects the admin role. Set `AUTH_SECRET` before deployment.

The initial admin password change screen/flow must be completed before operating the application; the flag is persisted so the sign-in API can signal the requirement, but this phase does not yet deliver the password-change UI or endpoint. Password recovery also requires a verified email-delivery workflow and is not implemented here.

## Environment and external services

See `.env.example` for the database, session key, and optional map service settings. Private identity-document storage, email delivery, push notifications, payment gateway, map-service production quota/terms, and native signing credentials are not configured in the repository. Do not collect card data or represent sandbox payments as live payments. Public OSM-compatible geocoding/routing endpoints have usage limits and are not an assured production service.

## Roadmap and acceptance gates

1. Reconcile the active `app/` router with the existing root modules and restore missing component/action modules or remove stale build artifacts; run TypeScript, lint, and production build checks.
2. Add verified email recovery, admin forced-password-change, CSRF/origin protection, and automated authentication / role-authorization tests.
3. Complete driver application forms, private document storage, admin review/decision history, resubmission, notifications, and backend status enforcement.
4. Exercise booking lead-time rules (Riyadh 2h, hourly 2h, intercity 12h), backend fare validation, offers/counteroffers, atomic assignment, and the complete ride lifecycle.
5. Integrate and test authorized GPS updates, maps/geocoding/routing, email and push providers, hosted/tokenized Saudi-market payments, refunds, finance, support, and moderation.
6. Add migration/seed/deployment instructions for production, monitor/audit controls, privacy retention/deletion, and run automated security and end-to-end tests.
7. Verify Capacitor 8 Android/iOS builds, permissions, AGP 8.13.0 / Gradle 8.13 compatibility, signing, deep links, and store configuration on actual build hosts.

Do not accept live bookings until these gates, the configured providers, the authorization checks, and deployed build are verified.
