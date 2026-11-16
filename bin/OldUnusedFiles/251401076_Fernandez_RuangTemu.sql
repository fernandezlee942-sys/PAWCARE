-- A
CREATE DATABASE ruangTemu;
CREATE TABLE karyawan (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    salary INT NOT NULL CHECK (salary >= 0),
    role VARCHAR(20) NOT NULL CHECK (role IN ('cashier', 'barista', 'manager'))
);
CREATE TABLE membership (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL
);
CREATE TABLE menu (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    price INT NOT NULL CHECK (price > 0)
);
CREATE TABLE penjualan (
    id SERIAL PRIMARY KEY,
    time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    cashier INT NOT NULL REFERENCES karyawan(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    price INT NOT NULL CHECK (price >= 0),
    member INT REFERENCES membership(id) ON UPDATE CASCADE ON DELETE RESTRICT
);
CREATE TABLE detail_penjualan (
    id_penjualan INT REFERENCES penjualan(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    id_menu INT REFERENCES menu(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price INT NOT NULL CHECK (unit_price >= 0),
    PRIMARY KEY (id_penjualan, id_menu)
);

INSERT INTO karyawan (name, role, salary) VALUES
('Andi Pratama', 'cashier', 3500000),
('Siti Rahma', 'cashier', 3700000),
('Budi Santoso', 'barista', 3800000),
('Rina Putri', 'barista', 3600000),
('Dimas Wijaya', 'manager', 6000000);

INSERT INTO menu (name, price) VALUES
('Espresso', 18000),
('Americano', 22000),
('Cappuccino', 28000),
('Cafe Latte', 30000),
('Matcha Latte', 32000),
('Croissant', 25000),
('French Fries', 20000),
('Chicken Sandwich', 38000);

INSERT INTO membership (name, email) VALUES
('Nadia Putri', 'nadia@email.com'),
('Farhan Akbar', 'farhan@email.com'),
('Citra Maharani', 'citra@email.com'),
('Rizky Ramadhan', 'rizky@email.com');

-- -------------------------------------------------------------------------------------------------------------------------------------------------------------------
-- B
SET timezone = 'Asia/Jakarta';

-- Andi nadia, 2 capp, 1 croiss
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 09:00:00+07', 1, 81000, 1);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (1, 3, 2, 28000), (1, 6, 1, 25000);

-- Siti, nonmem
-- 1 expres, 1 ff
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 10:15:00+07', 2, 38000, NULL);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (2, 1, 1, 18000), (2, 7, 1, 20000);

-- Andi-farh
-- 2 caflat, 1 chicksand
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 11:30:00+07', 1, 98000, 2);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (3, 4, 2, 30000), (3, 8, 1, 38000);

-- Siti, Citra
-- 1 matclat, 2 crois
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 13:00:00+07', 2, 82000, 3);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (4, 5, 1, 32000), (4, 6, 2, 25000);

-- Andi, nonmem
-- 2 americano, 1 ff
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 15:45:00+07', 1, 64000, NULL);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES 
(5, 2, 2, 22000), (5, 7, 1, 20000);

-- Siti, nadia
-- 1 expres, 1 caflat
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 17:20:00+07', 2, 48000, 1);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (6, 1, 1, 18000), (6, 4, 1, 30000);

-- Andi, nadia
-- 1 expres, 1 caflat
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 18:00:00+07', 1, 48000, 1);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (7, 1, 1, 18000), (7, 4, 1, 30000);

-- siti, farhan
-- 1 cappucino, 1 crois
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 18:20:00+07', 2, 53000, 2);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (8, 3, 1, 28000), (8, 6, 1, 25000);

-- Andi, citra
-- 1 expres, 1 caflat
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 18:40:00+07', 1, 48000, 3);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (9, 1, 1, 18000), (9, 4, 1, 30000);

-- siti, nadia
-- 1 cappucion, 1mactlat
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 19:00:00+07', 2, 60000, 1);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (10, 3, 1, 28000), (10, 5, 1, 32000);

-- Andi, farhan
-- 1 express
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 19:20:00+07', 1, 18000, 2);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (11, 1, 1, 18000);

-- siti, nonmem
-- 1 americano
INSERT INTO penjualan (time, cashier, price, member) VALUES ('2026-11-10 19:40:00+07', 2, 22000, NULL);
INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (12, 2, 1, 22000);

UPDATE menu SET price = 30000 WHERE name = 'Cappuccino';
UPDATE menu SET price = 35000 WHERE name = 'Matcha Latte';

UPDATE karyawan SET salary = salary + 250000 WHERE role = 'cashier';

INSERT INTO menu (name, price) VALUES ('Caramel Macchiato', 34000);

-- akbar got skill issue so bad i have to fix it for him, thank me akbar
UPDATE penjualan SET member = 2 WHERE id = 2;

INSERT INTO menu (name, price) VALUES ('Test Drink', 1000);
DELETE FROM menu WHERE name = 'Test Drink';
-- DELETE FROM menu WHERE name = 'Cappuccino';

-- -------------------------------------------------------------------------------------------------------------------------------------------------------------------
-- C

SELECT * FROM menu WHERE price > 25000;

SELECT name, price FROM menu;

SELECT name FROM karyawan WHERE role = 'cashier';

SELECT * FROM penjualan WHERE cashier = (SELECT id FROM karyawan WHERE name = 'Andi Pratama') AND price >= 50000;

-- --

SELECT p.id, p.time, k.name AS nama_kasir, p.price AS total_pembayaran 
FROM penjualan p 
JOIN karyawan k ON p.cashier = k.id;

SELECT DISTINCT m.id, m.name, m.email 
FROM membership m 
JOIN penjualan p ON m.id = p.member;

SELECT DISTINCT mn.name AS nama_menu
FROM menu mn
JOIN detail_penjualan dp ON mn.id = dp.id_menu;

SELECT m.id, m.name, COUNT(p.id) AS total_transaksi 
FROM membership m 
LEFT JOIN penjualan p ON m.id = p.member 
GROUP BY m.id, m.name;

SELECT mn.id, mn.name, COALESCE(SUM(dp.quantity), 0) AS total_unit_terjual
FROM menu mn
LEFT JOIN detail_penjualan dp ON mn.id = dp.id_menu
GROUP BY mn.id, mn.name;

-- --

SELECT DISTINCT m.id, m.name
FROM membership m
JOIN penjualan p ON m.id = p.member
JOIN detail_penjualan dp ON p.id = dp.id_penjualan
JOIN menu mn ON dp.id_menu = mn.id
WHERE mn.name IN ('Cappuccino', 'Cafe Latte');

SELECT m.id, m.name
FROM membership m
JOIN penjualan p ON m.id = p.member
JOIN detail_penjualan dp ON p.id = dp.id_penjualan
JOIN menu mn ON dp.id_menu = mn.id
WHERE mn.name IN ('Cappuccino', 'Cafe Latte')
GROUP BY m.id, m.name
HAVING COUNT(DISTINCT mn.name) = 2;

SELECT m.id, m.name
FROM membership m
JOIN penjualan p ON m.id = p.member
JOIN detail_penjualan dp ON p.id = dp.id_penjualan
JOIN menu mn ON dp.id_menu = mn.id
WHERE mn.name = 'Cafe Latte'
EXCEPT
SELECT m.id, m.name
FROM membership m
JOIN penjualan p ON m.id = p.member
JOIN detail_penjualan dp ON p.id = dp.id_penjualan
JOIN menu mn ON dp.id_menu = mn.id
WHERE mn.name = 'Cappuccino';

SELECT mn.id, mn.name
FROM menu mn
LEFT JOIN detail_penjualan dp ON mn.id = dp.id_menu
WHERE dp.id_menu IS NULL;

-- --

SELECT m.id, m.name
FROM membership m
JOIN penjualan p ON m.id = p.member
JOIN detail_penjualan dp ON p.id = dp.id_penjualan
JOIN menu mn ON dp.id_menu = mn.id
WHERE mn.name IN ('Espresso', 'Cafe Latte')
GROUP BY m.id, m.name
HAVING COUNT(DISTINCT mn.name) = 2;

SELECT m.id, m.name
FROM membership m
JOIN penjualan p ON m.id = p.member
JOIN detail_penjualan dp ON p.id = dp.id_penjualan
JOIN menu mn ON dp.id_menu = mn.id
WHERE mn.name IN ('Espresso', 'Cappuccino', 'Cafe Latte')
GROUP BY m.id, m.name
HAVING COUNT(DISTINCT mn.name) = 3;

-- -------------------------------------------------------------------------------------------------------------------------------------------------------------------
-- D
-- INSERT INTO karyawan (name, salary, role) VALUES ('Test', -100, 'cashier');
-- INSERT INTO membership (name, email) VALUES ('Test', 'nadia@email.com');
-- INSERT INTO menu (name, price) VALUES ('Test Menu', -5000);
-- INSERT INTO karyawan (name, salary, role) VALUES ('Test', 3000000, 'security');
-- INSERT INTO penjualan (time, cashier, price) VALUES (NOW(), 6767, 50000);
-- INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (1, 6767, 1, 10000);
-- INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (1, 1, 0, 18000);
-- -- ini duplikat dgn t1 andi nadia tadi
-- INSERT INTO detail_penjualan (id_penjualan, id_menu, quantity, unit_price) VALUES (1, 3, 1, 28000);