-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
BEGIN;
UPDATE products SET stock = stock + 1 WHERE id = 3;
ROLLBACK;
SELECT stock FROM products WHERE id = 3;
