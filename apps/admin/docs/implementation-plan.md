# Implementation plan and acceptance criteria

## Phase 0: owner decisions and discovery

- Confirm hostname and hosting provider.
- Confirm direct database access vs narrow admin API; provision a dedicated DB identity only after decision.
- Inspect production schema, migrations, storage, payment/order lifecycle, and backups.
- Confirm owner account, admin invitation/recovery process, roles, MFA requirement, and support visibility.
- Define data retention, customer export, order-state transitions, and refund workflow.

**Exit:** written decisions and staging access; no production mutation from this phase.

## Phase 1: secure foundation

- Scaffold standalone application with server-only data modules.
- Add admin identity/session model or selected identity provider integration.
- Build login, MFA, recovery, logout/revocation, rate limits, CSRF controls, secure headers, and central authorization.
- Add append-only audit events and admin lifecycle tooling.

**Acceptance:** unauthenticated and unauthorized requests fail server-side; sessions can be revoked; role changes and auth events are audited; secrets stay out of browser output.

## Phase 2: read-only operations

- Dashboard aggregates.
- Customer lookup with minimal fields.
- Order list/detail and support context.
- Search, filters, pagination, access scoping, redaction.

**Acceptance:** editors cannot access CRM; support cannot access unrelated admin/security data; object IDs cannot bypass authorization; PII is absent from routine logs.

## Phase 3: low-risk CMS writes

- Product/category/variant edits, media management, drafts and preview.
- Pages, banners, metadata, scheduled publishing.
- Validation, version/audit trail, safe archive and recoverability.

**Acceptance:** media limits and type checks enforced server-side; drafts are not public; publish and rollback paths verified.

## Phase 4: CRM/support operations

- Notes, ticket queues/assignment/status/messages, customer segments.
- Order transitions with explicit transition map and audit.

**Acceptance:** every write is permission checked, validated, attributable, and audited; invalid state transitions are rejected.

## Phase 5: controlled sensitive workflows

Consider exports, refunds, bulk operations, and outbound communication only after owner approval, permission design, provider integration, abuse limits, consent/retention rules, and dry-run/confirmation flow.

## Release checks

- Build and static checks pass.
- Unit and integration tests cover auth, RBAC, IDOR/BOLA, CSRF, validation, data transitions, and audit behavior.
- Manual review of CSP/security headers, cookie settings, media origin, browser bundle, and preview secrets.
- Backup restore drill has passed.
- Staging smoke test and migration review complete.
