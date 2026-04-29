# Launch Checklist (Production)

## 1) Environment
- Copy `.env.production.example` to your production environment.
- Set a strong `NEXTAUTH_SECRET` (32+ random chars).
- Set `NEXTAUTH_URL` to your real domain.
- Keep `CRON_SECRET` private and rotate regularly.

## 2) Health and Monitoring
- Verify health endpoint: `GET /api/health` returns `ok: true`.
- Add uptime monitoring to `/api/health`.
- Monitor 4xx/5xx rates and auth failures.

## 3) Security
- Confirm security headers are active from `next.config.mjs`.
- Rate limits active on sensitive APIs:
  - register
  - distribution approve/reject
  - subscription code generation
- Keep `SUPER_ADMIN` accounts minimal and protected with strong passwords.

## 4) RBAC Smoke Test
- Run: `node scripts/smoke-roles.mjs` against production-like env.
- Ensure all role checks pass before go-live.

## 5) Data Safety
- Daily DB backup enabled.
- Restore drill tested at least once.
- Audit logs export works from `/audit-logs`.

## 6) Final Gate
- `npm run lint`
- `npm run build`
- Start app and manually verify:
  - login/logout
  - waqf create/view permissions
  - distribution request + two-step approval
  - reports export + subscription codes page
  - subscription code redeem (`POST /api/subscription-codes/redeem`)

## 7) Postgres Migration (Recommended for Selling)
- Update `DATABASE_URL` to PostgreSQL connection string.
- Change `provider` in `prisma/schema.prisma` from `sqlite` to `postgresql`.
- Run:
  - `npx prisma migrate dev --name init_postgres`
  - `npx prisma generate`
- Run smoke test against PostgreSQL before production cutover.
