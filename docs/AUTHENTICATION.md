# Authentication hardening and role accounts

The active account endpoints in this phase are:

- `POST /api/auth/register` — public signup for customer and driver roles only. The client cannot create administrator accounts. Driver phones must be valid Saudi numbers; customer phones are internationally parsed and stored in E.164 format. Passwords are bcrypt-hashed, and duplicate email/phone checks are backed by unique database indexes.
- `POST /api/auth/login` — email/password authentication, account status check, selected-role check, account/IP failed-login throttling, and signed HTTP-only session cookie.
- `POST /api/auth/logout` — clears the session cookie.

Initial admin provisioning is an operator-only script, not a public endpoint. Configure `INITIAL_ADMIN_PASSWORD` through a secure shell/CI secret, then run `npx tsx scripts/create-admin.ts` once. Never expose this secret to browser bundles. `AUTH_SECRET` is required in production by the session implementation.

## Important deployment limitation

MongoDB Prisma schema updates need `npx prisma db push` (the MongoDB connector does not use Prisma SQL migration files). Run that command after deploying the `mustChangePassword` schema field. The account screens and routes in this phase are not a replacement for the existing but currently unwired ride/admin application modules. Cross-site request forgery protections, verified password reset, and the forced admin password-change UI/API remain required before production.
