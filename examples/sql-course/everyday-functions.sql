-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
SELECT UPPER(SUBSTRING(title FROM 1 FOR 3)) AS short_name FROM products WHERE id=1;
