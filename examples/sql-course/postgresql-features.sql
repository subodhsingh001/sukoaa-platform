-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
SELECT metadata->>'color' AS color FROM products WHERE id=1;
