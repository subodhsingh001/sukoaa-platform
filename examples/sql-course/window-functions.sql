-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
WITH ranked AS (SELECT customer_id,id,ROW_NUMBER() OVER(PARTITION BY customer_id ORDER BY created_at DESC,id DESC) AS rn FROM orders) SELECT customer_id,id FROM ranked WHERE rn=1 ORDER BY customer_id;
