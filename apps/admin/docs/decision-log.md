# Decision log

Status key: Proposed = recommended for planning; Needs owner decision = do not bake into implementation until confirmed.

| Topic | Current recommendation | Status |
| --- | --- | --- |
| Separate project | Keep admin portal in standalone `ks-yarn-tales-admin` folder/repository | Proposed; folder exists |
| Portal hostname | `admin.ksyarntales.com` | Needs owner decision |
| Hosting | Dedicated deployment project isolated from storefront | Proposed |
| Data access | Server-side direct PostgreSQL using dedicated least-privilege DB identity; fall back to narrow admin API if infra cannot isolate DB access | Proposed |
| Authentication | Separate admin identity/session; MFA required at least for owner/admin | Proposed |
| Roles | Owner, Admin, Editor, Support with deny-by-default permissions | Needs owner decision |
| Initial capabilities | Read-only dashboard/customer/order view, then CMS writes | Proposed |
| Refunds | Keep in payment provider dashboard in first release | Proposed |
| Customer exports | Disabled until explicitly approved and audited | Proposed |
| Customer communication | No automated outbound messages in first release | Proposed |
| Production data in previews | Prohibited by default | Proposed |
| RPO/RTO and retention | Define before launch | Needs owner decision |
| First owner bootstrap | Invite or one-time controlled setup; no permanent default password | Needs owner decision |

## Change record

- 2026-12-21: Initial security-first plan and documentation created. No application code, schema, credentials, or deployment settings changed.
- 2026-12-21: Owner confirmed `admin.ksyarntales.com`, email/password plus authenticator MFA, and a separate Vercel project. Implemented a standalone Next.js 16.4.6 fail-closed shell with no-index metadata and baseline security headers. No login or production data access is enabled. Production DB identity, MFA recovery flow, email delivery provider, admin bootstrap, and deployment configuration remain unconfigured.
