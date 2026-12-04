-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
UPDATE products SET stock=stock-1 WHERE id=3 AND stock>0 RETURNING id,stock;
