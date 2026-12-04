-- Run after schema.sql. Examples are independent; recreate the fixture between them.
SET search_path TO sql_school;
CREATE TABLE wishlist(customer_id integer REFERENCES customers(id),product_id integer REFERENCES products(id),PRIMARY KEY(customer_id,product_id)); INSERT INTO wishlist VALUES(1,2); SELECT customer_id,product_id FROM wishlist;
