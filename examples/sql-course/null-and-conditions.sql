-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
SELECT name FROM customers WHERE city IS NOT NULL ORDER BY id;
