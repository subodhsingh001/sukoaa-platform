-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
SELECT category, COUNT(*)::int AS product_count FROM products GROUP BY category ORDER BY category;
