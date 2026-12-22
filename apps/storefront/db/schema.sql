-- Yarn Stories database (Neon Postgres). The app creates these tables on first use;
-- this file is the same schema for reference or manual setup. Replace "public" to use another schema.
CREATE TABLE IF NOT EXISTS "public".users (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  session_version integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "public".addresses (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "public".users(id) ON DELETE CASCADE,
  name text NOT NULL,
  street text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  zip text NOT NULL,
  country text NOT NULL DEFAULT 'India',
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS addresses_user_idx ON "public".addresses (user_id);

CREATE TABLE IF NOT EXISTS "public".wishlist_items (
  user_id text NOT NULL REFERENCES "public".users(id) ON DELETE CASCADE,
  product_cuid text NOT NULL,
  added_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_cuid)
);

CREATE TABLE IF NOT EXISTS "public".orders (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "public".users(id) ON DELETE CASCADE,
  order_number text NOT NULL,
  placed_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'Processing',
  total numeric(12,2) NOT NULL DEFAULT 0,
  items integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS orders_user_idx ON "public".orders (user_id);
