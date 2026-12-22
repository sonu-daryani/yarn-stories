# Roles and permissions

Proposed roles; **Needs owner decision** before implementation. Permissions are enforced server-side and default to denied.

| Capability | Owner | Admin | Editor | Support |
| --- | --- | --- | --- | --- |
| Dashboard aggregate metrics | Yes | Yes | Limited | Limited |
| View customer profile | Yes | Yes | No | Yes, operational fields only |
| View orders | Yes | Yes | No | Yes |
| Change order/fulfillment status | Yes | Yes | No | Limited transitions |
| View/add CRM notes | Yes | Yes | No | Yes |
| Manage support tickets | Yes | Yes | No | Yes |
| Manage products/categories/media | Yes | Yes | Yes | No |
| Manage pages/banners/SEO | Yes | Yes | Yes | No |
| Publish content | Yes | Yes | Proposed: draft only | No |
| Manage coupons/promotions | Yes | Yes | No | No |
| Export customer data | Yes, audited | By explicit grant | No | No |
| Manage admins/roles/security settings | Yes, MFA + re-auth | No | No | No |
| View audit log | Yes | Limited | No | No |
| Delete/archive records | Yes, confirmation | Limited | Limited, own content | No |

## Scope rules

- Support sees only fields needed to respond and fulfill orders; hide auth/security details and payment-sensitive data.
- Editors cannot access CRM or customer PII.
- Customer exports require a dedicated permission, reason capture, re-authentication, audit event, and size limits.
- Role changes require owner permission and re-authentication; no self-promotion.
- Define precise allowed order status transitions before enabling order writes.
