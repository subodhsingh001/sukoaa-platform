SET search_path TO sql_school;
SET TIME ZONE 'UTC';

WITH paid AS (SELECT customer_id,SUM(total_cents)::int AS paid_cents FROM orders WHERE status='paid' GROUP BY customer_id) SELECT c.name,COALESCE(p.paid_cents,0) AS paid_cents FROM customers c LEFT JOIN paid p ON p.customer_id=c.id ORDER BY c.id;

SELECT to_char(date_trunc('month',created_at),'YYYY-MM') AS month,SUM(total_cents)::int AS paid_cents FROM orders WHERE status='paid' GROUP BY date_trunc('month',created_at) ORDER BY date_trunc('month',created_at);

-- Deliberately incorrect fanout example: compare 15400 with correct 9500.
SELECT SUM(o.total_cents) AS inflated_cents
FROM orders o JOIN order_items i ON i.order_id=o.id
WHERE o.status='paid';
