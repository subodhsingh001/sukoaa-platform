-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
SELECT title FROM products ORDER BY title;
