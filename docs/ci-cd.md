# CI and deploy pipeline

Two workflows live in `.github/workflows`.

## ci.yml (pull requests)

Three jobs run in parallel.

- **Migrations.** Starts an empty Postgres 16, runs the role permission tests, applies every migration with `prisma migrate deploy`, then runs `npm run migrate:diff`. The last step fails when `schema.prisma` and the migrations disagree.
- **Admin app.** Type check, lint, tests, build.
- **Storefront.** Type check, lint, build. Lint does not block yet because two older `react-hooks` errors remain in `components/hero/index.tsx` and `components/shop/ShopClient.tsx`. Remove `continue-on-error` after fixing them.

No job needs secrets. Both apps build with an empty environment.

## pipeline.yml (push to main)

1. `checks` runs ci.yml.
2. `migrate` applies new migrations to production, using the `PROD_DIRECT_URL` secret.
3. `smoke` waits for Vercel and checks that the storefront, the admin sign-in page and the login API answer.

Vercel builds both apps from the same push. It does not wait for the migration, so write migrations that the previous version of the code can still run against: add tables and columns first, remove them in a later release.

## One-time setup

1. GitHub, Settings, Environments, New environment, name it `production`.
2. In that environment, add the secret `PROD_DIRECT_URL`: the direct (not pooled) connection string of the `ks_migrator` role.
3. Optional: add yourself under Required reviewers. Each production migration then waits for your approval.
4. Optional: Settings, Branches, protect `main` and require the three CI jobs.
