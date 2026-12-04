-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
SELECT to_char(date_trunc('month',created_at),'YYYY-MM') AS month,SUM(total_cents)::int AS paid_cents FROM orders WHERE status='paid' GROUP BY date_trunc('month',created_at) ORDER BY date_trunc('month',created_at);
