-- Least-privilege roles for the two apps.
--
-- Run as the schema owner (on Neon, the project's owner role), which is also the
-- migration role. The migration role is not created here: it owns every table and
-- is the only role allowed to run DDL.
--
-- The roles are created without a password, so neither can log in yet. After this
-- migration is applied, set each password out of band (Neon console or
-- ALTER ROLE ... PASSWORD), then put the new connection strings in each app's
-- environment. Passwords never go into a migration file.
--
-- New tables get no grants by default. Every later migration that adds a table
-- must grant access to the roles that need it, or the apps cannot see it.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ks_storefront') THEN
    CREATE ROLE ks_storefront LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ks_admin') THEN
    CREATE ROLE ks_admin LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
END
$$;

-- Start from nothing: no table is readable through PUBLIC, and nobody but the
-- owner can create objects in the schema.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO ks_storefront, ks_admin;

-- ─────────────────────────────────────────────
-- ks_storefront: the public site
-- ─────────────────────────────────────────────

-- Customers and their own data.
GRANT SELECT, INSERT ON users TO ks_storefront;
GRANT UPDATE (name, email, password_hash, session_version) ON users TO ks_storefront;
GRANT SELECT, INSERT, UPDATE, DELETE ON addresses TO ks_storefront;
GRANT SELECT, INSERT, DELETE ON wishlist_items TO ks_storefront;

-- Orders are created and edited by the checkout. Status and payment columns are
-- not in the UPDATE list: only the admin changes those.
GRANT SELECT, INSERT ON orders TO ks_storefront;
GRANT UPDATE (user_id, customer, lines, subtotal, delivery_fee, total, items) ON orders TO ks_storefront;

-- Published content is read through queries that filter on status. The grants
-- cannot hide drafts, so those queries must always filter.
GRANT SELECT ON media_assets, categories, product_overrides, banners, pages,
  posts, tags, post_tags, reels TO ks_storefront;

-- Coupons are validated at checkout; only the use counter can change.
GRANT SELECT ON coupons TO ks_storefront;
GRANT UPDATE (used_count) ON coupons TO ks_storefront;

-- Customer-submitted records.
GRANT INSERT ON newsletter_subscribers TO ks_storefront;
GRANT UPDATE (is_active, unsubscribed_at) ON newsletter_subscribers TO ks_storefront;
GRANT SELECT, INSERT ON reviews TO ks_storefront;
GRANT SELECT, INSERT ON support_tickets, ticket_messages TO ks_storefront;

-- No access for ks_storefront to: admin_users, admin_sessions,
-- admin_recovery_codes, admin_invites, audit_log, crm_notes, customer_segments,
-- customer_segment_members, email_log, revalidation_outbox.

-- ─────────────────────────────────────────────
-- ks_admin: the admin portal
-- ─────────────────────────────────────────────

-- Customers: no password hash and no session counter. A query that selects
-- every column fails instead of leaking them.
GRANT SELECT (id, name, email, created_at) ON users TO ks_admin;
GRANT SELECT ON addresses TO ks_admin;

-- Orders: read everything, change only the workflow columns.
GRANT SELECT ON orders TO ks_admin;
GRANT UPDATE (status, payment_status, payment_ref, paid_at, fulfillment_status,
  tracking_carrier, tracking_number) ON orders TO ks_admin;

-- CMS.
GRANT SELECT, INSERT, UPDATE, DELETE ON media_assets, categories, product_overrides,
  banners, pages, posts, tags, post_tags, reels TO ks_admin;
GRANT SELECT ON newsletter_subscribers TO ks_admin;
GRANT UPDATE (is_active, unsubscribed_at) ON newsletter_subscribers TO ks_admin;
GRANT SELECT, INSERT, UPDATE ON revalidation_outbox TO ks_admin;

-- CRM. Coupons and notes are never hard-deleted: deactivate or soft-delete.
GRANT SELECT ON reviews TO ks_admin;
GRANT UPDATE (status, moderated_by_id) ON reviews TO ks_admin;
GRANT SELECT, INSERT, UPDATE ON coupons, crm_notes TO ks_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON customer_segments TO ks_admin;
GRANT SELECT, INSERT, DELETE ON customer_segment_members TO ks_admin;
GRANT SELECT ON support_tickets TO ks_admin;
GRANT UPDATE (status, priority, assigned_to_id, updated_at) ON support_tickets TO ks_admin;
GRANT SELECT, INSERT ON ticket_messages TO ks_admin;
GRANT SELECT, INSERT ON email_log TO ks_admin;
GRANT UPDATE (status, provider_id, error) ON email_log TO ks_admin;

-- Admin identity. Accounts are deactivated, never deleted, so history stays linked.
GRANT SELECT, INSERT, UPDATE ON admin_users, admin_invites TO ks_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON admin_sessions, admin_recovery_codes TO ks_admin;

-- Audit log: append and read only. The explicit REVOKE is a second lock in case
-- a broader grant is added later.
GRANT SELECT, INSERT ON audit_log TO ks_admin;
REVOKE UPDATE, DELETE, TRUNCATE ON audit_log FROM ks_admin, ks_storefront, PUBLIC;
