-- npm install bcrypt buat hash pw nnti


-- The Whole sql to make the database

-- 1. ENUM TYPES CREATION

CREATE TYPE enum_user_privilege AS ENUM ('admin', 'customer', 'staff_groomer');
CREATE TYPE enum_status_akun AS ENUM ('aktif', 'nonaktif');
CREATE TYPE enum_jenis_hewan AS ENUM ('Kucing', 'Anjing', 'Kelinci', 'Burung');
CREATE TYPE enum_tipe_layanan AS ENUM ('Grooming', 'Pet Hotel', 'Vaksinasi', 'Konsultasi');
CREATE TYPE enum_status_kandang AS ENUM ('tersedia', 'terisi', 'perawatan');
CREATE TYPE enum_status_booking AS ENUM ('menunggu_konfirmasi', 'diterima', 'sedang_digrooming', 'menginap', 'selesai');
CREATE TYPE enum_status_order AS ENUM ('menunggu_pembayaran', 'diproses', 'dikirim', 'selesai', 'dibatalkan');
CREATE TYPE enum_status_langganan AS ENUM ('aktif', 'dijeda', 'dibatalakan');



-- -- 2. TABLES CREATION
-- -- 2.1 Master Users & Pets
CREATE TABLE users (
    id_user SERIAL PRIMARY KEY,
    nama_lengkap VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    no_hp VARCHAR(20),
    alamat TEXT,
    user_privilege enum_user_privilege DEFAULT 'customer',
    status_akun enum_status_akun DEFAULT 'aktif',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

CREATE TABLE pets (
    id_pet SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    nama_hewan VARCHAR(50) NOT NULL,
    jenis_hewan enum_jenis_hewan NOT NULL,
    ras VARCHAR(50),
    jenis_kelamin VARCHAR(10),
    tanggal_lahir DATE,
    berat_kg DECIMAL(5,2),
    -- ttal angka sblm dan sesdh koma maks 5, angka stlh koma (precision cmn ble ampe 2)
    alergi TEXT,
    catatan_khusus TEXT
);

-- 2.2 Product Catalog
CREATE TABLE categories (
    id_category SERIAL PRIMARY KEY,
    nama_kategori VARCHAR(50) NOT NULL
);

CREATE TABLE brands (
    id_brand SERIAL PRIMARY KEY,
    nama_brand VARCHAR(50) NOT NULL
);

CREATE TABLE products (
    id_product SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES categories(id_category) ON DELETE RESTRICT,
    brand_id INT NOT NULL REFERENCES brands(id_brand) ON DELETE RESTRICT,
    nama_produk VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    aturan_dosis_pakai TEXT
);

CREATE TABLE wishlists (
    id_wishlist SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES products(id_product) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, product_id) -- mencegah 1 produk masuk 2x di wishlist user yang sama
);

CREATE TABLE product_variants (
    id_variant SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id_product) ON DELETE CASCADE,
    sku VARCHAR(50) UNIQUE NOT NULL,
    nama_varian VARCHAR(50) NOT NULL,
    harga DECIMAL(12,2) NOT NULL,
    stok INT DEFAULT 0,
    tanggal_kadaluarsa DATE,
    berat_gram INT
);

-- 2.3 Services & Facilities
CREATE TABLE services (
    id_service SERIAL PRIMARY KEY,
    nama_layanan VARCHAR(100) NOT NULL,
    tipe_layanan enum_tipe_layanan NOT NULL,
    harga_layanan DECIMAL(12,2) NOT NULL,
    durasi_menit INT
);

CREATE TABLE branches (
    id_branch SERIAL PRIMARY KEY,
    nama_cabang VARCHAR(100) NOT NULL,
    alamat TEXT,
    kota VARCHAR(50),
    no_telepon VARCHAR(20),
    kapasitas_kandang INT DEFAULT 0
);

CREATE TABLE veterinarians (
    id_dokter SERIAL PRIMARY KEY,
    nama_dokter VARCHAR(100) NOT NULL,
    no_str VARCHAR(50) UNIQUE NOT NULL,
    no_telepon VARCHAR(20)
);

CREATE TABLE kennels (
    id_kennel SERIAL PRIMARY KEY,
    branch_id INT NOT NULL REFERENCES branches(id_branch) ON DELETE CASCADE,
    nomor_kandang VARCHAR(20) NOT NULL,
    tipe_kandang VARCHAR(50),
    status_kandang enum_status_kandang DEFAULT 'tersedia'
);

-- 2.4 Auto Subscriptions (Didefinisikan awal untuk referensi ke Orders)
CREATE TABLE auto_subscriptions (
    id_subscription SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    pet_id INT NOT NULL REFERENCES pets(id_pet) ON DELETE CASCADE,
    frekuensi_pengiriman VARCHAR(50) NOT NULL,
    next_delivery_date DATE,
    status_langganan enum_status_langganan DEFAULT 'aktif'
);

CREATE TABLE subscription_details (
    id_subscription_detail SERIAL PRIMARY KEY,
    subscription_id INT NOT NULL REFERENCES auto_subscriptions(id_subscription) ON DELETE CASCADE,
    variant_id INT NOT NULL REFERENCES product_variants(id_variant) ON DELETE RESTRICT,
    jumlah INT NOT NULL DEFAULT 1
);

-- 2.5 Transactions & Bookings
CREATE TABLE service_bookings (
    id_booking SERIAL PRIMARY KEY,
    booking_code VARCHAR(30) UNIQUE NOT NULL,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    pet_id INT NOT NULL REFERENCES pets(id_pet) ON DELETE CASCADE,
    service_id INT NOT NULL REFERENCES services(id_service) ON DELETE RESTRICT,
    branch_id INT NOT NULL REFERENCES branches(id_branch) ON DELETE RESTRICT,
    kennel_id INT REFERENCES kennels(id_kennel) ON DELETE SET NULL,
    booking_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    total_biaya DECIMAL(12,2) NOT NULL,
    status_booking enum_status_booking DEFAULT 'menunggu_konfirmasi'
);

CREATE TABLE pet_medical_records (
    id_medical_record SERIAL PRIMARY KEY,
    pet_id INT NOT NULL REFERENCES pets(id_pet) ON DELETE CASCADE,
    booking_id INT REFERENCES service_bookings(id_booking) ON DELETE SET NULL,
    dokter_id INT NOT NULL REFERENCES veterinarians(id_dokter) ON DELETE RESTRICT,
    diagnosis TEXT,
    resep_obat TEXT,
    tindakan TEXT,
    record_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE product_reviews (
    id_review SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id_product) ON DELETE CASCADE,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    ulasan TEXT,
    tanggal_ulasan TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    id_order SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    subscription_id INT REFERENCES auto_subscriptions(id_subscription) ON DELETE SET NULL,
    tanggal_order TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_harga DECIMAL(12,2) NOT NULL,
    status_order enum_status_order DEFAULT 'menunggu_pembayaran'
);

CREATE TABLE order_details (
    id_order_detail SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id_order) ON DELETE CASCADE,
    variant_id INT NOT NULL REFERENCES product_variants(id_variant) ON DELETE RESTRICT,
    jumlah INT NOT NULL DEFAULT 1,
    harga_satuan DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL
);

-- role msh lom dijalankan karna gw g yakin soal cara kerjanya


-- 3. POSTGRESQL ROLE & GRANT MANAGEMENT

-- 3.1 Pembuatan Role Database Sesuai Privilege
-- CREATE ROLE role_admin;
-- CREATE ROLE role_staff_groomer;
-- CREATE ROLE role_customer;

-- 3.2 HAK AKSES ROLE ADMIN (Akses Penuh Seluruh Tabel & Sequence)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO role_admin;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO role_admin;

-- 3.3 HAK AKSES ROLE STAFF GROOMER / MEDIS
-- Staf dapat melihat katalog, melihat & mengupdate booking/kandang, serta mencatat rekam medis
-- GRANT SELECT ON categories, brands, products, product_variants, services, branches, kennels, users, pets TO role_staff_groomer;
-- GRANT SELECT, INSERT, UPDATE ON service_bookings, pet_medical_records TO role_staff_groomer;
-- GRANT UPDATE ON kennels TO role_staff_groomer;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO role_staff_groomer;

-- 3.4 HAK AKSES ROLE CUSTOMER
-- Customer dapat melihat katalog, membuat booking, membuat order, ulasan, serta berlangganan
-- GRANT SELECT ON categories, brands, products, product_variants, services, branches, kennels, veterinarians TO role_customer;
-- GRANT SELECT, INSERT, UPDATE ON users, pets TO role_customer;
-- GRANT SELECT, INSERT ON service_bookings, orders, order_details, product_reviews, auto_subscriptions, subscription_details TO role_customer;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO role_customer;

-- 4. CONTOH IMPLEMENTASI AKA PEMBERIAN HAK TO USER SPESIFIK

-- Membuat user database fisik dan memasukkannya ke dalam Role terkait:
-- CREATE USER user_admin_pawcare WITH PASSWORD 'AdminSecurePassword123!';
-- GRANT role_admin TO user_admin_pawcare;

-- CREATE USER user_staff_budi WITH PASSWORD 'GroomerPassword123!';
-- GRANT role_staff_groomer TO user_staff_budi;














































-- Dummy















-- -- Master Users & Pets

-- -- USERS (20 DATA)
-- INSERT INTO users
-- (nama_lengkap, email, password_hash, no_hp, alamat, user_privilege, status_akun)
-- VALUES
-- ('Andi Saputra', 'andi@gmail.com', 'hash_andi', '081234567801', 'Medan', 'admin', 'aktif'),
-- ('Budi Santoso', 'budi@gmail.com', 'hash_budi', '081234567802', 'Jakarta', 'customer', 'aktif'),
-- ('Citra Dewi', 'citra@gmail.com', 'hash_citra', '081234567803', 'Bandung', 'customer', 'aktif'),
-- ('Deni Pratama', 'deni@gmail.com', 'hash_deni', '081234567804', 'Surabaya', 'staff_groomer', 'aktif'),
-- ('Eka Putri', 'eka@gmail.com', 'hash_eka', '081234567805', 'Medan', 'customer', 'aktif'),
-- ('Fajar Nugroho', 'fajar@gmail.com', 'hash_fajar', '081234567806', 'Yogyakarta', 'customer', 'aktif'),
-- ('Gina Maharani', 'gina@gmail.com', 'hash_gina', '081234567807', 'Semarang', 'customer', 'aktif'),
-- ('Hendra Wijaya', 'hendra@gmail.com', 'hash_hendra', '081234567808', 'Medan', 'staff_groomer', 'aktif'),
-- ('Intan Permata', 'intan@gmail.com', 'hash_intan', '081234567809', 'Jakarta', 'customer', 'aktif'),
-- ('Joko Susilo', 'joko@gmail.com', 'hash_joko', '081234567810', 'Bandung', 'customer', 'nonaktif'),
-- ('Kevin Alexander', 'kevin@gmail.com', 'hash_kevin', '081234567811', 'Medan', 'customer', 'aktif'),
-- ('Lina Marlina', 'lina@gmail.com', 'hash_lina', '081234567812', 'Bogor', 'customer', 'aktif'),
-- ('Maya Sari', 'maya@gmail.com', 'hash_maya', '081234567813', 'Medan', 'customer', 'aktif'),
-- ('Nanda Putra', 'nanda@gmail.com', 'hash_nanda', '081234567814', 'Malang', 'staff_groomer', 'aktif'),
-- ('Oscar Fernando', 'oscar@gmail.com', 'hash_oscar', '081234567815', 'Jakarta', 'customer', 'aktif'),
-- ('Putri Amelia', 'putri@gmail.com', 'hash_putri', '081234567816', 'Medan', 'customer', 'aktif'),
-- ('Rizky Ramadhan', 'rizky@gmail.com', 'hash_rizky', '081234567817', 'Depok', 'customer', 'aktif'),
-- ('Salsa Nabila', 'salsa@gmail.com', 'hash_salsa', '081234567818', 'Medan', 'customer', 'nonaktif'),
-- ('Tono Haryanto', 'tono@gmail.com', 'hash_tono', '081234567819', 'Bekasi', 'customer', 'aktif'),
-- ('Umi Kalsum', 'umi@gmail.com', 'hash_umi', '081234567820', 'Medan', 'customer', 'aktif');


-- -- PETS (20 DATA)
-- INSERT INTO pets
-- (user_id, nama_hewan, jenis_hewan, ras, jenis_kelamin, tanggal_lahir, berat_kg, alergi, catatan_khusus)
-- VALUES
-- (1, 'Milo', 'Kucing', 'Persia', 'Jantan', '2022-01-10', 4.50, 'Tidak ada', 'Suka makanan ikan'),
-- (2, 'Luna', 'Kucing', 'Anggora', 'Betina', '2021-05-12', 3.80, 'Debu', 'Perlu sampo khusus'),
-- (3, 'Bruno', 'Anjing', 'Golden Retriever', 'Jantan', '2020-03-15', 25.50, 'Tidak ada', 'Aktif'),
-- (4, 'Coco', 'Kelinci', 'Holland Lop', 'Betina', '2023-02-10', 1.50, 'Tidak ada', 'Mudah stres'),
-- (5, 'Kiko', 'Burung', 'Lovebird', 'Jantan', '2022-06-20', 0.10, NULL, 'Suka berkicau'),
-- (6, 'Max', 'Anjing', 'Bulldog', 'Jantan', '2021-08-11', 18.00, 'Ayam', 'Alergi protein ayam'),
-- (7, 'Mimi', 'Kucing', 'Persia', 'Betina', '2022-09-10', 4.00, NULL, 'Bulu panjang'),
-- (8, 'Rocky', 'Anjing', 'Poodle', 'Jantan', '2023-01-01', 7.50, NULL, 'Perlu grooming rutin'),
-- (9, 'Snowy', 'Kelinci', 'Anggora', 'Betina', '2023-04-05', 1.80, NULL, 'Bulu tebal'),
-- (10, 'Oreo', 'Kucing', 'Domestik', 'Jantan', '2021-12-12', 3.50, 'Susu', 'Tidak boleh susu'),
-- (11, 'Chiko', 'Burung', 'Kenari', 'Jantan', '2022-07-07', 0.15, NULL, 'Perlu kandang bersih'),
-- (12, 'Bella', 'Anjing', 'Shih Tzu', 'Betina', '2020-11-11', 6.00, NULL, 'Rutin potong bulu'),
-- (13, 'Simba', 'Kucing', 'Maine Coon', 'Jantan', '2021-10-10', 6.50, NULL, 'Bulu panjang'),
-- (14, 'Mochi', 'Kelinci', 'Mini Rex', 'Betina', '2023-05-05', 1.20, NULL, 'Suka wortel'),
-- (15, 'Leo', 'Kucing', 'Bengal', 'Jantan', '2022-02-02', 5.00, NULL, 'Aktif bermain'),
-- (16, 'Daisy', 'Anjing', 'Beagle', 'Betina', '2021-03-03', 12.00, NULL, 'Suka berjalan'),
-- (17, 'Piko', 'Burung', 'Parkit', 'Jantan', '2022-08-08', 0.12, NULL, 'Perlu vitamin'),
-- (18, 'Nala', 'Kucing', 'Ragdoll', 'Betina', '2022-04-04', 4.80, NULL, 'Bulu sensitif'),
-- (19, 'Bobby', 'Anjing', 'Labrador', 'Jantan', '2020-06-06', 28.00, NULL, 'Aktif'),
-- (20, 'Cici', 'Kucing', 'Scottish Fold', 'Betina', '2023-07-07', 3.20, NULL, 'Perlu pemeriksaan rutin');








-- -- Product Catalog
-- -- CATEGORIES
-- INSERT INTO categories (nama_kategori) VALUES
-- ('Makanan Hewan'),
-- ('Minuman Hewan'),
-- ('Shampoo'),
-- ('Vitamin'),
-- ('Obat Hewan'),
-- ('Pasir Kucing'),
-- ('Perawatan Bulu'),
-- ('Aksesoris'),
-- ('Mainan Hewan'),
-- ('Kandang'),
-- ('Peralatan Grooming'),
-- ('Snack Hewan'),
-- ('Suplemen'),
-- ('Pembersih Kandang'),
-- ('Vitamin Kucing'),
-- ('Vitamin Anjing'),
-- ('Makanan Kelinci'),
-- ('Makanan Burung'),
-- ('Peralatan Makan'),
-- ('Perawatan Gigi');


-- -- BRANDS
-- INSERT INTO brands (nama_brand) VALUES
-- ('Royal Canin'),
-- ('Whiskas'),
-- ('Pedigree'),
-- ('Me-O'),
-- ('Pro Plan'),
-- ('Hills'),
-- ('Sheba'),
-- ('Equilibrio'),
-- ('Bolt'),
-- ('Friskies'),
-- ('Oral Care'),
-- ('Pet Republic'),
-- ('Bio Groom'),
-- ('Virbac'),
-- ('Drontal'),
-- ('Nutriplus'),
-- ('SmartHeart'),
-- ('Nature Bridge'),
-- ('Happy Cat'),
-- ('Fancy Feast');


-- -- PRODUCTS
-- INSERT INTO products
-- (category_id, brand_id, nama_produk, deskripsi, aturan_dosis_pakai)
-- VALUES
-- (1, 1, 'Royal Canin Persian', 'Makanan kucing Persia', 'Sesuai berat badan'),
-- (1, 2, 'Whiskas Tuna', 'Makanan kucing rasa tuna', 'Sesuai petunjuk kemasan'),
-- (1, 3, 'Pedigree Adult', 'Makanan anjing dewasa', 'Sesuai berat badan'),
-- (3, 13, 'Bio Groom Shampoo', 'Shampoo hewan', 'Gunakan saat mandi'),
-- (4, 16, 'Vitamin Pet', 'Vitamin hewan peliharaan', 'Ikuti label produk'),
-- (5, 14, 'Pet Antiseptic', 'Antiseptik hewan', 'Sesuai arahan dokter'),
-- (6, 12, 'Cat Litter', 'Pasir kucing', 'Ganti secara berkala'),
-- (7, 13, 'Coat Conditioner', 'Kondisioner bulu', 'Gunakan setelah shampoo'),
-- (8, 12, 'Pet Collar', 'Kalung hewan', 'Gunakan sesuai ukuran'),
-- (9, 12, 'Pet Ball', 'Bola mainan hewan', 'Gunakan saat bermain'),
-- (10, 12, 'Pet Cage', 'Kandang hewan', 'Sesuaikan ukuran hewan'),
-- (11, 13, 'Grooming Brush', 'Sikat bulu hewan', 'Gunakan secara rutin'),
-- (12, 7, 'Sheba Snack', 'Snack kucing', 'Berikan secukupnya'),
-- (13, 5, 'Pro Plan Supplement', 'Suplemen hewan', 'Ikuti petunjuk kemasan'),
-- (14, 12, 'Cage Cleaner', 'Pembersih kandang', 'Gunakan sesuai petunjuk'),
-- (15, 2, 'Whiskas Vitamin', 'Vitamin kucing', 'Ikuti petunjuk kemasan'),
-- (16, 3, 'Pedigree Vitamin', 'Vitamin anjing', 'Ikuti petunjuk kemasan'),
-- (17, 18, 'Rabbit Food', 'Makanan kelinci', 'Berikan sesuai kebutuhan'),
-- (18, 12, 'Bird Food', 'Makanan burung', 'Berikan setiap hari'),
-- (19, 12, 'Pet Bowl', 'Tempat makan hewan', 'Cuci secara rutin');


-- -- PRODUCT VARIANTS
-- INSERT INTO product_variants
-- (product_id, sku, nama_varian, harga, stok, tanggal_kadaluarsa, berat_gram)
-- VALUES
-- (1, 'SKU001', '400 gram', 85000, 50, '2027-12-31', 400),
-- (2, 'SKU002', '1 kg', 65000, 40, '2027-11-30', 1000),
-- (3, 'SKU003', '3 kg', 180000, 30, '2027-10-31', 3000),
-- (4, 'SKU004', '250 ml', 95000, 25, '2027-09-30', 250),
-- (5, 'SKU005', '100 ml', 75000, 45, '2027-12-31', 100),
-- (6, 'SKU006', '100 ml', 55000, 35, '2027-08-31', 100),
-- (7, 'SKU007', '5 liter', 120000, 20, '2028-01-31', 5000),
-- (8, 'SKU008', '200 ml', 85000, 25, '2027-12-31', 200),
-- (9, 'SKU009', 'Small', 25000, 60, NULL, NULL),
-- (10, 'SKU010', 'Medium', 30000, 50, NULL, NULL),
-- (11, 'SKU011', 'Large', 250000, 10, NULL, NULL),
-- (12, 'SKU012', 'Standard', 45000, 30, NULL, NULL),
-- (13, 'SKU013', '100 gram', 35000, 45, '2027-11-30', 100),
-- (14, 'SKU014', '250 gram', 95000, 20, '2027-10-31', 250),
-- (15, 'SKU015', '500 ml', 65000, 30, '2027-12-31', 500),
-- (16, 'SKU016', '60 tablet', 85000, 25, '2027-09-30', 100),
-- (17, 'SKU017', '100 ml', 70000, 25, '2027-08-31', 100),
-- (18, 'SKU018', '1 kg', 45000, 40, '2027-12-31', 1000),
-- (19, 'SKU019', '500 gram', 30000, 50, '2027-12-31', 500),
-- (20, 'SKU020', 'Double Bowl', 55000, 30, NULL, NULL);





-- -- Services and Facility
-- -- SERVICES
-- INSERT INTO services
-- (nama_layanan, tipe_layanan, harga_layanan, durasi_menit)
-- VALUES
-- ('Grooming Basic', 'Grooming', 75000, 60),
-- ('Grooming Premium', 'Grooming', 150000, 120),
-- ('Grooming Kucing', 'Grooming', 100000, 90),
-- ('Grooming Anjing', 'Grooming', 125000, 90),
-- ('Pet Hotel Harian', 'Pet Hotel', 100000, 1440),
-- ('Pet Hotel Premium', 'Pet Hotel', 175000, 1440),
-- ('Vaksin Rabies', 'Vaksinasi', 150000, 30),
-- ('Vaksin Tricat', 'Vaksinasi', 200000, 30),
-- ('Vaksin Parvo', 'Vaksinasi', 225000, 30),
-- ('Konsultasi Umum', 'Konsultasi', 75000, 30),
-- ('Konsultasi Kulit', 'Konsultasi', 100000, 45),
-- ('Grooming Kelinci', 'Grooming', 85000, 60),
-- ('Grooming Burung', 'Grooming', 65000, 45),
-- ('Pet Hotel Kucing', 'Pet Hotel', 90000, 1440),
-- ('Pet Hotel Anjing', 'Pet Hotel', 125000, 1440),
-- ('Vaksin Kombinasi', 'Vaksinasi', 250000, 30),
-- ('Konsultasi Nutrisi', 'Konsultasi', 85000, 30),
-- ('Grooming Anti Kutu', 'Grooming', 175000, 120),
-- ('Konsultasi Gigi', 'Konsultasi', 95000, 30),
-- ('Grooming Express', 'Grooming', 50000, 30);


-- -- BRANCHES
-- INSERT INTO branches
-- (nama_cabang, alamat, kota, no_telepon, kapasitas_kandang)
-- VALUES
-- ('PawCare Medan 1', 'Jl. Gatot Subroto', 'Medan', '061111111', 10),
-- ('PawCare Medan 2', 'Jl. Setia Budi', 'Medan', '061111112', 12),
-- ('PawCare Jakarta 1', 'Jl. Sudirman', 'Jakarta', '021111111', 15),
-- ('PawCare Jakarta 2', 'Jl. Kemang', 'Jakarta', '021111112', 10),
-- ('PawCare Bandung 1', 'Jl. Dago', 'Bandung', '022111111', 12),
-- ('PawCare Surabaya 1', 'Jl. Darmo', 'Surabaya', '031111111', 10),
-- ('PawCare Semarang', 'Jl. Pemuda', 'Semarang', '024111111', 8),
-- ('PawCare Yogyakarta', 'Jl. Malioboro', 'Yogyakarta', '027411111', 10),
-- ('PawCare Bogor', 'Jl. Pajajaran', 'Bogor', '025111111', 8),
-- ('PawCare Malang', 'Jl. Ijen', 'Malang', '034111111', 10),
-- ('PawCare Medan 3', 'Jl. Ring Road', 'Medan', '061111113', 15),
-- ('PawCare Depok', 'Jl. Margonda', 'Depok', '021111113', 10),
-- ('PawCare Bekasi', 'Jl. Ahmad Yani', 'Bekasi', '021111114', 10),
-- ('PawCare Tangerang', 'Jl. BSD', 'Tangerang', '021111115', 12),
-- ('PawCare Bali', 'Jl. Kuta', 'Denpasar', '036111111', 10),
-- ('PawCare Palembang', 'Jl. Sudirman', 'Palembang', '071111111', 10),
-- ('PawCare Pekanbaru', 'Jl. Sudirman', 'Pekanbaru', '076111111', 8),
-- ('PawCare Makassar', 'Jl. Urip', 'Makassar', '041111111', 10),
-- ('PawCare Solo', 'Jl. Slamet Riyadi', 'Solo', '027111111', 8),
-- ('PawCare Padang', 'Jl. Khatib Sulaiman', 'Padang', '075111111', 8);


-- -- VETERINARIANS
-- INSERT INTO veterinarians
-- (nama_dokter, no_str, no_telepon)
-- VALUES
-- ('Drh. Ahmad', 'STR001', '081300000001'),
-- ('Drh. Bunga', 'STR002', '081300000002'),
-- ('Drh. Candra', 'STR003', '081300000003'),
-- ('Drh. Dinda', 'STR004', '081300000004'),
-- ('Drh. Eka', 'STR005', '081300000005'),
-- ('Drh. Farhan', 'STR006', '081300000006'),
-- ('Drh. Gina', 'STR007', '081300000007'),
-- ('Drh. Hendra', 'STR008', '081300000008'),
-- ('Drh. Indah', 'STR009', '081300000009'),
-- ('Drh. Juna', 'STR010', '081300000010'),
-- ('Drh. Kiki', 'STR011', '081300000011'),
-- ('Drh. Lala', 'STR012', '081300000012'),
-- ('Drh. Maya', 'STR013', '081300000013'),
-- ('Drh. Niko', 'STR014', '081300000014'),
-- ('Drh. Oki', 'STR015', '081300000015'),
-- ('Drh. Putra', 'STR016', '081300000016'),
-- ('Drh. Rina', 'STR017', '081300000017'),
-- ('Drh. Sinta', 'STR018', '081300000018'),
-- ('Drh. Taufik', 'STR019', '081300000019'),
-- ('Drh. Vina', 'STR020', '081300000020');


-- -- KENNELS
-- INSERT INTO kennels
-- (branch_id, nomor_kandang, tipe_kandang, status_kandang)
-- VALUES
-- (1, 'K001', 'Kucing', 'tersedia'),
-- (1, 'K002', 'Anjing', 'terisi'),
-- (2, 'K003', 'Kucing', 'tersedia'),
-- (2, 'K004', 'Anjing', 'perawatan'),
-- (3, 'K005', 'Kucing', 'terisi'),
-- (3, 'K006', 'Anjing', 'tersedia'),
-- (4, 'K007', 'Kelinci', 'tersedia'),
-- (4, 'K008', 'Burung', 'terisi'),
-- (5, 'K009', 'Kucing', 'tersedia'),
-- (5, 'K010', 'Anjing', 'terisi'),
-- (6, 'K011', 'Kelinci', 'tersedia'),
-- (6, 'K012', 'Burung', 'perawatan'),
-- (7, 'K013', 'Kucing', 'tersedia'),
-- (8, 'K014', 'Anjing', 'terisi'),
-- (9, 'K015', 'Kelinci', 'tersedia'),
-- (10, 'K016', 'Kucing', 'terisi'),
-- (11, 'K017', 'Anjing', 'tersedia'),
-- (12, 'K018', 'Burung', 'tersedia'),
-- (13, 'K019', 'Kucing', 'perawatan'),
-- (14, 'K020', 'Anjing', 'terisi');





-- -- Auto Subscriptions
-- -- AUTO SUBSCRIPTIONS
-- INSERT INTO auto_subscriptions
-- (user_id, pet_id, frekuensi_pengiriman, next_delivery_date, status_langganan)
-- VALUES
-- (1, 1, 'Bulanan', '2026-12-01', 'aktif'),
-- (2, 2, 'Mingguan', '2026-11-20', 'aktif'),
-- (3, 3, 'Bulanan', '2026-12-05', 'aktif'),
-- (4, 4, 'Bulanan', '2026-12-10', 'dijeda'),
-- (5, 5, 'Mingguan', '2026-11-18', 'aktif'),
-- (6, 6, 'Bulanan', '2026-12-15', 'aktif'),
-- (7, 7, 'Bulanan', '2026-12-20', 'aktif'),
-- (8, 8, 'Mingguan', '2026-11-22', 'aktif'),
-- (9, 9, 'Bulanan', '2026-12-25', 'aktif'),
-- (10, 10, 'Bulanan', '2026-12-01', 'dibatalakan'),
-- (11, 11, 'Mingguan', '2026-11-25', 'aktif'),
-- (12, 12, 'Bulanan', '2026-12-03', 'aktif'),
-- (13, 13, 'Bulanan', '2026-12-08', 'aktif'),
-- (14, 14, 'Mingguan', '2026-11-28', 'aktif'),
-- (15, 15, 'Bulanan', '2026-12-12', 'aktif'),
-- (16, 16, 'Bulanan', '2026-12-17', 'aktif'),
-- (17, 17, 'Mingguan', '2026-11-30', 'dijeda'),
-- (18, 18, 'Bulanan', '2026-12-22', 'aktif'),
-- (19, 19, 'Bulanan', '2026-12-27', 'aktif'),
-- (20, 20, 'Mingguan', '2026-11-29', 'aktif');


-- -- SUBSCRIPTION DETAILS
-- INSERT INTO subscription_details
-- (subscription_id, variant_id, jumlah)
-- VALUES
-- (1, 1, 2),
-- (2, 2, 1),
-- (3, 3, 1),
-- (4, 4, 2),
-- (5, 5, 1),
-- (6, 6, 2),
-- (7, 7, 1),
-- (8, 8, 1),
-- (9, 9, 2),
-- (10, 10, 1),
-- (11, 11, 1),
-- (12, 12, 2),
-- (13, 13, 1),
-- (14, 14, 1),
-- (15, 15, 2),
-- (16, 16, 1),
-- (17, 17, 1),
-- (18, 18, 2),
-- (19, 19, 1),
-- (20, 20, 1);










-- -- Transactions and bookings


-- -- SERVICE BOOKINGS
-- INSERT INTO service_bookings
-- (booking_code, user_id, pet_id, service_id, branch_id, kennel_id,
--  booking_time, check_in_time, check_out_time, total_biaya, status_booking)
-- VALUES
-- ('BKG001', 1, 1, 1, 1, NULL, '2026-11-01 09:00', NULL, NULL, 75000, 'selesai'),
-- ('BKG002', 2, 2, 2, 1, NULL, '2026-11-02 10:00', NULL, NULL, 150000, 'selesai'),
-- ('BKG003', 3, 3, 5, 2, 3, '2026-11-03 08:00', '2026-11-03 09:00', NULL, 100000, 'menginap'),
-- ('BKG004', 4, 4, 12, 2, NULL, '2026-11-04 11:00', NULL, NULL, 85000, 'diterima'),
-- ('BKG005', 5, 5, 13, 3, NULL, '2026-11-05 09:00', NULL, NULL, 65000, 'selesai'),
-- ('BKG006', 6, 6, 4, 3, NULL, '2026-11-06 10:00', NULL, NULL, 125000, 'selesai'),
-- ('BKG007', 7, 7, 3, 4, NULL, '2026-11-07 09:00', NULL, NULL, 100000, 'selesai'),
-- ('BKG008', 8, 8, 6, 4, 7, '2026-11-08 08:00', '2026-11-08 09:00', NULL, 175000, 'menginap'),
-- ('BKG009', 9, 9, 12, 5, NULL, '2026-11-09 11:00', NULL, NULL, 85000, 'diterima'),
-- ('BKG010', 10, 10, 10, 5, NULL, '2026-11-10 13:00', NULL, NULL, 75000, 'menunggu_konfirmasi'),
-- ('BKG011', 11, 11, 13, 6, NULL, '2026-11-11 09:00', NULL, NULL, 65000, 'selesai'),
-- ('BKG012', 12, 12, 7, 6, NULL, '2026-11-12 10:00', NULL, NULL, 150000, 'selesai'),
-- ('BKG013', 13, 13, 18, 7, NULL, '2026-11-13 09:00', NULL, NULL, 175000, 'sedang_digrooming'),
-- ('BKG014', 14, 14, 12, 8, NULL, '2026-11-14 11:00', NULL, NULL, 85000, 'diterima'),
-- ('BKG015', 15, 15, 14, 9, 15, '2026-11-15 08:00', '2026-11-15 09:00', NULL, 90000, 'menginap'),
-- ('BKG016', 16, 16, 15, 10, 16, '2026-11-16 08:00', '2026-11-16 09:00', NULL, 125000, 'menginap'),
-- ('BKG017', 17, 17, 10, 11, NULL, '2026-11-17 10:00', NULL, NULL, 75000, 'menunggu_konfirmasi'),
-- ('BKG018', 18, 18, 8, 12, NULL, '2026-11-18 09:00', NULL, NULL, 200000, 'diterima'),
-- ('BKG019', 19, 19, 4, 13, NULL, '2026-11-19 10:00', NULL, NULL, 125000, 'selesai'),
-- ('BKG020', 20, 20, 3, 14, NULL, '2026-11-20 09:00', NULL, NULL, 100000, 'sedang_digrooming');


-- -- PET MEDICAL RECORDS
-- INSERT INTO pet_medical_records
-- (pet_id, booking_id, dokter_id, diagnosis, resep_obat, tindakan, record_date)
-- VALUES
-- (1, 1, 1, 'Kulit sehat', 'Tidak ada', 'Pemeriksaan umum', '2026-11-01 10:00'),
-- (2, 2, 2, 'Bulu rontok ringan', 'Vitamin bulu', 'Pemeriksaan kulit', '2026-11-02 11:00'),
-- (3, 3, 3, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan umum', '2026-11-03 10:00'),
-- (4, 4, 4, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan fisik', '2026-11-04 12:00'),
-- (5, 5, 5, 'Kondisi sehat', 'Vitamin burung', 'Pemeriksaan umum', '2026-11-05 10:00'),
-- (6, 6, 6, 'Alergi makanan', 'Obat sesuai resep', 'Pemeriksaan alergi', '2026-11-06 11:00'),
-- (7, 7, 7, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan umum', '2026-11-07 10:00'),
-- (8, 8, 8, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan fisik', '2026-11-08 10:00'),
-- (9, 9, 9, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan umum', '2026-11-09 12:00'),
-- (10, 10, 10, 'Gangguan pencernaan ringan', 'Obat sesuai resep', 'Pemeriksaan pencernaan', '2026-11-10 14:00'),
-- (11, 11, 11, 'Kondisi sehat', 'Vitamin burung', 'Pemeriksaan umum', '2026-11-11 10:00'),
-- (12, 12, 12, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan vaksin', '2026-11-12 11:00'),
-- (13, 13, 13, 'Bulu kusut', 'Tidak ada', 'Pemeriksaan kulit', '2026-11-13 10:00'),
-- (14, 14, 14, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan umum', '2026-11-14 12:00'),
-- (15, 15, 15, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan umum', '2026-11-15 10:00'),
-- (16, 16, 16, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan fisik', '2026-11-16 10:00'),
-- (17, 17, 17, 'Kekurangan vitamin', 'Vitamin burung', 'Pemeriksaan nutrisi', '2026-11-17 11:00'),
-- (18, 18, 18, 'Kondisi sehat', 'Tidak ada', 'Vaksinasi', '2026-11-18 10:00'),
-- (19, 19, 19, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan umum', '2026-11-19 11:00'),
-- (20, 20, 20, 'Kondisi sehat', 'Tidak ada', 'Pemeriksaan umum', '2026-11-20 10:00');


-- -- PRODUCT REVIEWS
-- INSERT INTO product_reviews
-- (product_id, user_id, rating, ulasan, tanggal_ulasan)
-- VALUES
-- (1, 1, 5, 'Kualitas makanan sangat bagus', '2026-11-01 10:00'),
-- (2, 2, 4, 'Kucing saya menyukainya', '2026-11-02 10:00'),
-- (3, 3, 5, 'Cocok untuk anjing dewasa', '2026-11-03 10:00'),
-- (4, 4, 4, 'Shampoo wangi dan lembut', '2026-11-04 10:00'),
-- (5, 5, 5, 'Vitamin berkualitas', '2026-11-05 10:00'),
-- (6, 6, 4, 'Produk cukup bagus', '2026-11-06 10:00'),
-- (7, 7, 5, 'Pasir mudah dibersihkan', '2026-11-07 10:00'),
-- (8, 8, 4, 'Bulu hewan menjadi lembut', '2026-11-08 10:00'),
-- (9, 9, 5, 'Kalung sangat bagus', '2026-11-09 10:00'),
-- (10, 10, 4, 'Mainan disukai hewan', '2026-11-10 10:00'),
-- (11, 11, 5, 'Kandang cukup kuat', '2026-11-11 10:00'),
-- (12, 12, 4, 'Sikat nyaman digunakan', '2026-11-12 10:00'),
-- (13, 13, 5, 'Snack disukai kucing', '2026-11-13 10:00'),
-- (14, 14, 4, 'Suplemen bagus', '2026-11-14 10:00'),
-- (15, 15, 5, 'Pembersih kandang efektif', '2026-11-15 10:00'),
-- (16, 16, 4, 'Vitamin cukup baik', '2026-11-16 10:00'),
-- (17, 17, 5, 'Mudah diberikan', '2026-11-17 10:00'),
-- (18, 18, 4, 'Kelinci menyukai makanan ini', '2026-11-18 10:00'),
-- (19, 19, 5, 'Pakan burung bagus', '2026-11-19 10:00'),
-- (20, 20, 4, 'Tempat makan berkualitas', '2026-11-20 10:00');


-- -- ORDERS
-- INSERT INTO orders
-- (user_id, subscription_id, tanggal_order, total_harga, status_order)
-- VALUES
-- (1, 1, '2026-11-01 10:00', 170000, 'selesai'),
-- (2, 2, '2026-11-02 10:00', 65000, 'selesai'),
-- (3, 3, '2026-11-03 10:00', 180000, 'dikirim'),
-- (4, 4, '2026-11-04 10:00', 190000, 'diproses'),
-- (5, 5, '2026-11-05 10:00', 75000, 'selesai'),
-- (6, 6, '2026-11-06 10:00', 110000, 'menunggu_pembayaran'),
-- (7, 7, '2026-11-07 10:00', 120000, 'selesai'),
-- (8, 8, '2026-11-08 10:00', 85000, 'dikirim'),
-- (9, 9, '2026-11-09 10:00', 50000, 'diproses'),
-- (10, 10, '2026-11-10 10:00', 30000, 'dibatalkan'),
-- (11, 11, '2026-11-11 10:00', 250000, 'selesai'),
-- (12, 12, '2026-11-12 10:00', 90000, 'dikirim'),
-- (13, 13, '2026-11-13 10:00', 70000, 'selesai'),
-- (14, 14, '2026-11-14 10:00', 95000, 'diproses'),
-- (15, 15, '2026-11-15 10:00', 130000, 'selesai'),
-- (16, 16, '2026-11-16 10:00', 85000, 'menunggu_pembayaran'),
-- (17, 17, '2026-11-17 10:00', 70000, 'selesai'),
-- (18, 18, '2026-11-18 10:00', 90000, 'dikirim'),
-- (19, 19, '2026-11-19 10:00', 30000, 'diproses'),
-- (20, 20, '2026-11-20 10:00', 55000, 'selesai');


-- -- ORDER DETAILS
-- INSERT INTO order_details
-- (order_id, variant_id, jumlah, harga_satuan, subtotal)
-- VALUES
-- (1, 1, 2, 85000, 170000),
-- (2, 2, 1, 65000, 65000),
-- (3, 3, 1, 180000, 180000),
-- (4, 4, 2, 95000, 190000),
-- (5, 5, 1, 75000, 75000),
-- (6, 6, 2, 55000, 110000),
-- (7, 7, 1, 120000, 120000),
-- (8, 8, 1, 85000, 85000),
-- (9, 9, 2, 25000, 50000),
-- (10, 10, 1, 30000, 30000),
-- (11, 11, 1, 250000, 250000),
-- (12, 12, 2, 45000, 90000),
-- (13, 17, 1, 70000, 70000),
-- (14, 14, 1, 95000, 95000),
-- (15, 15, 2, 65000, 130000),
-- (16, 16, 1, 85000, 85000),
-- (17, 17, 1, 70000, 70000),
-- (18, 18, 2, 45000, 90000),
-- (19, 19, 1, 30000, 30000),
-- (20, 20, 1, 55000, 55000);