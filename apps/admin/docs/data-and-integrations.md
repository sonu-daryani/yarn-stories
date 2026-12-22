# Data and integrations

## Existing storefront model inventory

The current storefront Prisma schema includes:

- Commerce: `User`, `Address`, `Product`, `ProductImage`, `ProductVariant`, `Category`, `Order`, `OrderItem`, `Coupon`, `Review`, `CartItem`, `WishlistItem`.
- Admin/content: `AdminUser`, `Post`, `Tag`, `PostTag`, `Page`, `Banner`, `NewsletterSubscriber`, `MediaAsset`.
- CRM/support: `CrmNote`, `CustomerSegment`, `SupportTicket`, `TicketMessage`.

The storefront API has customer auth/account, categories/orders, payment provider routes, and CJ integrations. No admin auth or admin CRUD route set was found during planning. Existing models are not proof that every table exists in production; inspect production schema and migration history before connecting.

## Required schema review

Before implementation, inspect actual production schema and constraints. Review whether:

- Admin credentials are isolated from customer credentials and whether admin MFA/session tables are needed.
- `Role` values shared by `User` and `AdminUser` create unnecessary coupling.
- Orders have payment status, currency, fulfillment/tracking data, cancellation/refund state, and idempotency keys.
- Customer segments have membership/rules and whether notes/tickets need retention and deletion behavior.
- Content has preview/version history and publishing audit.
- Media has ownership, storage key, checksum, and safe lifecycle/deletion tracking.
- Money uses safe integer minor units/Decimal and currency is explicit; current schema uses Float and should be reviewed before write workflows.
- Timestamps/time zones, indexes, uniqueness, foreign key delete behavior, and PII retention are suitable.

Use additive migrations, review them, and test on a sanitized staging database. Avoid destructive production migration until backed up and restore-tested.

## Integration contracts

- Database: server-only adapter, dedicated least-privilege credentials, parameterized queries, explicit timeouts.
- Object storage/CDN: signed upload/download operations, scoped keys, validated type/size, audit events.
- Payment providers: read payment state through server-side APIs if needed; refunds initially remain in provider consoles.
- Email: admin invitation/recovery only at first; define provider and sender verification before enabling.
- Storefront: only published catalog/content is public. Drafts and admin-only fields never enter public responses or caches.
- Optional analytics: aggregate data only; no customer PII unless separately approved.

## Data classification

- Public: published product and page content.
- Internal: drafts, stock notes, support ticket status, operational metrics.
- Confidential: customer identities, email, phone, postal address, order history, CRM notes.
- Secret: passwords, session tokens, API keys, payment credentials, database credentials.

Use classification to drive permissions, logging, exports, retention, and backups.
