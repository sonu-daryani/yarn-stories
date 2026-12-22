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

Documentation and architecture planning only. No admin application, API, database migration, or production configuration has been implemented yet. Decisions explicitly marked **Needs owner decision** must be settled before implementation depends on them.

## Implemented foundation

The standalone Next.js app now contains a private, non-indexed landing shell and baseline security headers. It intentionally has no admin authentication, database connection, or production data integration yet. Production access remains closed until dedicated credentials, MFA recovery, and first-owner bootstrap are implemented and configured.
