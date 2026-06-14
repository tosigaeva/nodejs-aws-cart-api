INSERT INTO users (id, name, email, password)
VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'tosigaeva',
    'tosigaeva@example.com',
    'TEST_PASSWORD'
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'demo',
    'demo@example.com',
    'TEST_PASSWORD'
  )
ON CONFLICT (name) DO NOTHING;

INSERT INTO carts (id, user_id, created_at, updated_at, status)
VALUES
  (
    '11111111-1111-4111-8111-111111111111',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    NOW(),
    NOW(),
    'OPEN'
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    NOW(),
    NOW(),
    'ORDERED'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO cart_items (
  cart_id,
  product_id,
  count,
  product_title,
  product_description,
  product_price
)
VALUES
  (
    '11111111-1111-4111-8111-111111111111',
    '19ba3d6a-f8ed-491b-a192-0a33b71b38c4',
    2,
    'Ceramic Coffee Mug',
    'White 350ml mug for hot drinks',
    12
  ),
  (
    '11111111-1111-4111-8111-111111111111',
    '7567ec4b-b10c-48c5-9345-fc73c48a80aa',
    1,
    'Wireless Desk Lamp',
    'Rechargeable LED lamp with touch control',
    35
  )
ON CONFLICT (cart_id, product_id) DO UPDATE SET
  count = EXCLUDED.count,
  product_title = EXCLUDED.product_title,
  product_description = EXCLUDED.product_description,
  product_price = EXCLUDED.product_price;

INSERT INTO orders (
  id,
  user_id,
  cart_id,
  payment,
  delivery,
  comments,
  status,
  total
)
VALUES
  (
    '33333333-3333-4333-8333-333333333333',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    '22222222-2222-4222-8222-222222222222',
    '{}'::jsonb,
    '{"address":"Demo address","firstName":"Demo","lastName":"User","comment":"Seed order"}'::jsonb,
    'Seed order',
    'ORDERED',
    47
  )
ON CONFLICT (id) DO NOTHING;
