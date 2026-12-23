# KS Yarn Tales Admin Portal

Standalone, security-first CMS and CRM for KS Yarn Tales. This application is kept outside the storefront repository so its dependencies, deployment, access controls, and change history can be managed independently.

## Documentation

- [Architecture](docs/architecture.md): system boundaries, recommended stack, hosting, and data flow.
- [Security](docs/security.md): threat model and required controls.
- [Roles and permissions](docs/roles-and-permissions.md): proposed access matrix.
- [Data and integrations](docs/data-and-integrations.md): records, ownership, and integration contracts.
- [Operations](docs/operations.md): environments, secrets, backups, monitoring, and incident response.
- [Implementation plan](docs/implementation-plan.md): phased build plan and acceptance criteria.
- [Decision log](docs/decision-log.md): assumptions and choices that need owner confirmation.

## Current status

Sign-in is built: email and password, then a 6-digit authenticator code, then a session. The portal reads real data (orders, customers) from the shared Neon database. Content and customer-management tools are not built yet.

## What you can manage

- Store: orders (read only), products, categories, coupons.
- Content: banners, pages (Markdown), blog posts.
- Products and categories can be filled from the shop's current catalog with Import current catalog on the Products page.
- Saving content writes to the database and adds a row to `revalidation_outbox`. The storefront does not read any of this yet: it still serves its built-in catalog until it is switched to the database.
- Photos, covers and reel videos are uploaded from the browser straight to the R2 bucket with a short-lived signed link (images up to 10 MB, videos up to 100 MB). "or use a link" is still there as a fallback.
- Set `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `R2_PUBLIC_BASE_URL` on the admin project, and give the bucket this CORS rule:

  ```json
  [{ "AllowedOrigins": ["https://admin.ksyarntales.com"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
  ```

## How sign-in works

- Passwords are hashed with Argon2id. New passwords need 12+ characters and are checked against the Have I Been Pwned range API (only a 5-character hash prefix is sent).
- Every account has an authenticator app (TOTP) and 10 one-use recovery codes. An account cannot be created without finishing authenticator setup.
- After the password step the browser holds only a signed 5 minute cookie. The session cookie is a random 32-byte token; only its SHA-256 hash is stored. Sessions end after 30 minutes idle or 12 hours.
- Five wrong passwords or codes lock the account for 1 minute, doubling to 15. Each address is limited to 20 failures per 15 minutes. A used authenticator code cannot be used again.
- Inviting, disabling accounts and changing the password ask for a fresh authenticator code.
- All sign-in events and admin changes go to `audit_log`, which the database role can insert into and read but not edit or delete.
- Roles: OWNER (superadmin), ADMIN, EDITOR, SUPPORT. Permissions are listed in `src/server/permissions.ts`.
- There is no public sign-up. Accounts are created from an invite link that works once and expires in 48 hours.

## Setting it up

1. Apply the migrations in `packages/db` to the database, then give the `ks_admin` role a password.
2. Set these in Vercel for the admin project (see `.env.example`): `DATABASE_URL` (the `ks_admin` role, not the owner role), `ADMIN_MFA_KEY`, `ADMIN_SESSION_SECRET`. Until all three are set the login page says the portal is not configured.
3. Create the first owner. This needs database access, which is the root of trust:

```bash
DATABASE_URL=... NEXT_PUBLIC_ADMIN_URL=https://admin.ksyarntales.com npm run invite -w apps/admin -- you@example.com OWNER
```

4. Open the printed link, choose a password, scan the QR code, and save the recovery codes.
5. Later invites are made from Team in the portal.

Losing `ADMIN_MFA_KEY` makes every stored authenticator secret unreadable, so keep a copy in a password manager.

## Tests

`npm test` runs unit tests for the crypto, TOTP, recovery code, permission and password code. The role grants are tested in `packages/db`.
