SET search_path TO sql_school;
DO $$
DECLARE paid bigint; items bigint;
BEGIN
 SELECT SUM(total_cents) INTO paid FROM orders WHERE status='paid';
 SELECT SUM(i.quantity*i.unit_price_cents) INTO items FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.status='paid';
 IF paid IS DISTINCT FROM 9500 OR items IS DISTINCT FROM paid THEN
   RAISE EXCEPTION 'Revenue does not reconcile: orders %, items %', paid, items;
 END IF;
 IF (SELECT COUNT(*) FROM customers) <> 3 THEN RAISE EXCEPTION 'Unexpected customer fixture'; END IF;
 RAISE NOTICE 'Fixture and revenue checks passed';
END $$;
