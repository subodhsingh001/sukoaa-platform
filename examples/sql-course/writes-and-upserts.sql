-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
UPDATE products SET stock=stock+1 WHERE id=2 RETURNING id,stock;
