# Security requirements and threat model

## Assets to protect

Admin identities and sessions; customer PII and addresses; orders and payment references; product/content integrity; database credentials; media storage credentials; audit records; deployment secrets.

## Threats considered

Credential stuffing, phishing, stolen browser sessions, CSRF, XSS, IDOR/BOLA, privilege escalation, SQL injection, malicious uploads, SSRF through image URLs, accidental destructive actions, compromised dependencies, exposed preview deployments, and abuse by a legitimate but over-privileged account.

## Required controls

### Identity and sessions

- Separate admin identity table or identity provider; never promote a customer account to admin based on a client-supplied field.
- MFA required for owner/admin accounts; require MFA for every role if provider supports it cleanly.
- Strong password hashing using a maintained password-hashing library (Argon2id preferred; otherwise a modern bcrypt configuration); never store or log plaintext passwords.
- Secure, HttpOnly, SameSite cookies; HTTPS only; rotate session identifiers after login and privilege changes; server-side revocation; idle and absolute expiry; logout revokes session.
- Rate-limit login, recovery, and MFA attempts; generic failure messages; short lockout/backoff that resists enumeration and denial of service.
- Recovery tokens single-use, short-lived, stored hashed, and delivered through verified channels. Admin invitation and recovery flows must be audited.

### Authorization

- Deny by default. Centralize permissions and check them on every server request, including server actions, APIs, downloads, media signing, and background jobs.
- Use RBAC plus resource scope for customer/order records. UI hiding is not authorization.
- Validate record ownership/relations server-side to prevent IDOR/BOLA.
- Require confirmation/re-authentication for sensitive actions (account/role changes, bulk edits, exports, refund-related actions).
- No shared admin accounts. Disable access promptly when a user leaves.

### Input, output, and browser security

- Validate all input with schemas, length limits, enums, URL allowlists, and server-derived prices/roles.
- Parameterized database access only. Never concatenate user data into SQL.
- Encode output and sanitize rich text with a maintained allowlist sanitizer. Use a restrictive Content Security Policy and standard security headers.
- CSRF protection for state-changing requests; validate Origin/Host and use SameSite cookies.
- No arbitrary fetch of user-supplied URLs. If URL fetching is required, allowlist hosts and block private/link-local IPs after DNS resolution.

### Files and media

- Allowlist file types and inspect file signatures, not just extensions or client MIME claims.
- Enforce size and image dimension limits; rename files; malware scan where available; strip unsafe metadata when appropriate.
- Use short-lived signed upload URLs scoped to one object and operation. Prevent path traversal and overwrite of another asset.
- Avoid serving active HTML/SVG uploads from the admin origin. Use a separate media origin or force safe download/content disposition.
- Audit upload, replacement, and deletion; protect files referenced by published content or orders.

### Database and secrets

- Dedicated admin DB identity with minimum table/operation grants. No production credentials in Git, browser bundles, logs, screenshots, or preview builds.
- Separate secrets per environment; rotate on suspected exposure and staff changes.
- Restrict database network access to the admin deployment where infrastructure allows. Use TLS to database.
- Use transactions and explicit state transitions for order/content actions. Soft-delete or archive when business records need retention.
- Backups encrypted and access-limited; periodically prove restore works.

### Audit and privacy

- Append-only audit trail: actor, action, target, timestamp, request/correlation ID, and safe before/after diff. Exclude passwords, tokens, payment secrets, and unnecessary PII.
- Audit sign-in success/failure, MFA/recovery, role changes, exports, edits, publish/unpublish, order status changes, media changes, and sensitive reads/exports.
- Restrict audit access and protect retention from ordinary admins.
- Collect only customer data needed for operations. Redact PII from logs and error reports. Define retention and deletion rules before adding exports.

### Dependencies and release

- Pin and review dependencies, enable automated vulnerability alerts, and keep server-only packages out of client bundles.
- Protect main branch and require review/checks for production changes. Avoid untrusted preview access to production secrets/data.
- Run authorization, CSRF, validation, upload, and session tests as release gates.

## High-risk actions excluded from initial release

Refunds, customer bulk export, bulk delete, mass outbound messages, changing admin roles, and arbitrary URL import. Add only with an explicit owner-approved workflow, least-privilege permission, audit event, rate limit, and recovery/confirmation path.

## Incident response minimum

Be able to revoke all sessions, disable an admin, rotate secrets, pause uploads, and inspect audit events. Record escalation contacts and provider console access in the private operations runbook (never in this repository).
