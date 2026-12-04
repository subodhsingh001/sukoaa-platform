-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
CREATE INDEX paid_orders_idx ON orders(customer_id,created_at,id) WHERE status='paid'; SELECT id FROM orders WHERE status='paid' ORDER BY id;
