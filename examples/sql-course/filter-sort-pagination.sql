-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
SELECT title FROM products WHERE stock > 0 ORDER BY price_cents, id LIMIT 2;
