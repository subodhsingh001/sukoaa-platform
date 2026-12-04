-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
SELECT c.name, COALESCE(SUM(o.total_cents),0)::int AS paid_cents FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status='paid' GROUP BY c.id,c.name ORDER BY c.id;
