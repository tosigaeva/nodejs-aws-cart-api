CREATE TYPE cart_status AS ENUM ('OPEN', 'ORDERED');

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  name text NOT NULL UNIQUE,
  email text,
  password text NOT NULL
);

CREATE TABLE IF NOT EXISTS carts (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  status cart_status NOT NULL
);

CREATE TABLE IF NOT EXISTS cart_items (
  cart_id uuid NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL,
  count integer NOT NULL CHECK (count >= 0),
  product_title text,
  product_description text,
  product_price integer,
  PRIMARY KEY (cart_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  cart_id uuid NOT NULL REFERENCES carts(id),
  payment jsonb,
  delivery jsonb,
  comments text,
  status text NOT NULL,
  total numeric NOT NULL
);
