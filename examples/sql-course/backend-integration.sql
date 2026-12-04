-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
PREPARE paid_for(integer) AS SELECT id FROM orders WHERE customer_id=$1 AND status='paid' ORDER BY id; EXECUTE paid_for(2); DEALLOCATE paid_for;
