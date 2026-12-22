# Architecture

## Goals

Build a private operations portal for product/content administration and customer/order support. Keep it separate from the public storefront codebase and give it a smaller attack surface than the storefront.

## Proposed shape

- Standalone Next.js application in this repository, with a server-only backend-for-frontend (BFF).
- Deploy to a dedicated production project and hostname (proposed: `admin.ksyarntales.com`; **Needs owner decision**).
- All privileged reads/writes happen in server-only route handlers or server actions. Browser code receives only the minimum response data needed by the page.
- Use the existing PostgreSQL database through a dedicated, least-privilege admin database identity. Keep credentials in server environment only. Do not expose database credentials or privileged storefront APIs to the browser.
- Use Prisma server-side, after verifying compatibility with the installed versions and database provider during implementation. Keep admin schema changes as reviewed migrations.
- Put media in the existing object storage/CDN if supported, with server-authorized upload signing and private write credentials. Never accept arbitrary remote URLs as uploads.
- Keep payment provider calls server-side. Prefer provider-hosted dashboards for refunds/payment disputes in the first release unless an explicit, audited refund flow is designed.

## Trust boundaries and data flow

1. Admin browser -> HTTPS -> admin application.
2. Authentication/session middleware establishes the actor; each handler rechecks session, account status, role, and resource scope.
3. Server-only service layer validates input and applies business rules.
4. Server-only database access uses a dedicated identity; writes are transaction-based where multiple records must stay consistent.
5. Media uploads use short-lived signed requests and validated metadata; public site reads published media only.
6. External services (email, payment, storage) receive only scoped credentials and are called server-side.

No browser request can choose a role, actor ID, tenant, price, or permission. These values are derived from the authenticated server session and trusted database state.

## Application boundaries

Suggested modules:

- `auth`: login, MFA, recovery, session lifecycle, account lockout.
- `authorization`: centralized permission definitions and resource checks.
- `audit`: immutable security and business-event recording.
- `catalog`: products, categories, variants, stock, images.
- `content`: pages, banners, SEO, publishing/preview.
- `crm`: customer search/profile, notes, segments, support tickets.
- `orders`: read-first order handling, status transitions, fulfillment notes.
- `media`: upload policy, signed URLs, metadata, lifecycle.
- `integrations`: database, storage, payment/email provider adapters.

Keep route handlers thin: authenticate -> authorize -> validate -> call service -> audit -> return a minimal response.

## Data access choice

Recommended initial model: server-side direct access to the existing PostgreSQL database, with a separate admin DB role scoped to necessary tables and operations. This avoids adding a broad privileged API to the public storefront. If the database host cannot provide a dedicated role or network restrictions, pause and design a narrow authenticated admin API instead. Do not reuse the storefront’s public/customer session as admin authentication.

## Deployment isolation

- Separate repo, deployment project, environment variables, preview access, and hostname from the storefront.
- Production admin access must be protected from search indexing and should be gated at the application layer. Optional identity-aware access proxy is an extra layer, not a substitute for application authentication.
- Preview deployments must use non-production data and credentials. Do not connect previews to production data by default.
- A production release requires a successful build, migration review, and the security acceptance checks in `implementation-plan.md`.

## First release boundary

Start read-only for dashboard, customers, and orders. Add writes behind focused permissions and audit logging. Exclude bulk destructive actions, arbitrary SQL, payment refunds, and direct customer messaging until their separate workflows and safeguards are specified.
