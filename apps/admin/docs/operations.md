# Operations and deployment

## Environments

- Local: synthetic or sanitized data; no production secrets.
- Preview: isolated project/credentials and non-production dataset. Production access disabled by default.
- Production: dedicated admin deployment, hostname, database credential, storage credential, and monitoring.

## Secrets

Keep secrets in the deployment provider’s encrypted environment store or a managed secret manager. Do not commit `.env` files. Maintain a private inventory of variable names, owners, rotation process, and environments; never put secret values in this repository. Rotate after suspected disclosure or admin departure.

## Release and migrations

1. Review code and migration diff.
2. Run build, lint, unit/integration tests, and authorization tests.
3. Test migration on staging snapshot and verify rollback/restore strategy.
4. Confirm preview has no production secrets/data.
5. Deploy, run smoke checks, inspect errors, and verify audit events.
6. Roll back application if needed; database rollback must follow the migration-specific recovery plan.

## Backups and recovery

- Define RPO/RTO with the owner (**Needs owner decision**).
- Ensure automated encrypted database backups and media durability/versioning.
- Restrict restore access to named operators.
- Schedule restore drills; document exact recovery commands privately.
- Back up audit data according to retention policy.

## Monitoring

Monitor authentication failures, lockouts, MFA/recovery, permission denials, admin write failures, database connection errors, unusual exports, upload failures, and deployment health. Alert on bursts and admin role changes. Logs must redact credentials, tokens, and unnecessary customer PII.

## Incident response

1. Revoke sessions and disable affected identities.
2. Rotate credentials and revoke signed upload links/integration tokens.
3. Preserve audit and provider logs; assess data accessed or changed.
4. Restore data or correct records from verified backups/audit trail.
5. Notify owner and follow applicable customer/regulatory obligations.
6. Record cause, scope, fixes, and follow-up controls.

Keep phone numbers, provider escalation contacts, and private recovery access in a private runbook, not in Git.
