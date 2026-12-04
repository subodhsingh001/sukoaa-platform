DROP SCHEMA IF EXISTS sql_school CASCADE;
CREATE SCHEMA sql_school;
SET search_path TO sql_school;
SET TIME ZONE 'UTC';
CREATE TABLE customers(id integer PRIMARY KEY, name text NOT NULL, city text, email text UNIQUE);
CREATE TABLE products(id integer PRIMARY KEY, title text NOT NULL, category text NOT NULL, price_cents integer NOT NULL CHECK(price_cents>=0), stock integer NOT NULL CHECK(stock>=0), metadata jsonb NOT NULL DEFAULT '{}');
CREATE TABLE orders(id integer PRIMARY KEY, customer_id integer NOT NULL REFERENCES customers(id), status text NOT NULL CHECK(status IN ('paid','pending','cancelled')), total_cents integer NOT NULL CHECK(total_cents>=0), created_at timestamptz NOT NULL);
CREATE TABLE order_items(order_id integer REFERENCES orders(id), product_id integer REFERENCES products(id), quantity integer NOT NULL CHECK(quantity>0), unit_price_cents integer NOT NULL CHECK(unit_price_cents>=0), PRIMARY KEY(order_id,product_id));
INSERT INTO customers VALUES(1,'Subo','Kolkata','subo@example.test'),(2,'Mira','Delhi','mira@example.test'),(3,'Dev',NULL,NULL);
INSERT INTO products VALUES(1,'Notebook','Stationery',1200,5,'{"color":"green"}'),(2,'Lamp','Home',3500,2,'{"color":"white"}'),(3,'Bag','Travel',2400,0,'{"color":"blue"}'),(4,'Pen','Stationery',100,20,'{"color":"blue"}');
INSERT INTO orders VALUES(101,1,'paid',5900,'2026-01-10T10:00:00Z'),(102,1,'pending',2400,'2026-01-11T10:00:00Z'),(103,2,'paid',3600,'2026-02-01T10:00:00Z'),(104,2,'cancelled',100,'2026-02-03T10:00:00Z');
INSERT INTO order_items VALUES(101,1,2,1200),(101,2,1,3500),(102,3,1,2400),(103,1,3,1200),(104,4,1,100);

