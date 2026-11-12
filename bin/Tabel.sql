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



-- 2. TABLES CREATION
-- 2.1 Master Users & Pets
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




-- 3. POSTGRESQL ROLE & GRANT MANAGEMENT

-- 3.1 Pembuatan Role Database Sesuai Privilege
CREATE ROLE role_admin;
CREATE ROLE role_staff_groomer;
CREATE ROLE role_customer;

-- 3.2 HAK AKSES ROLE ADMIN (Akses Penuh Seluruh Tabel & Sequence)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO role_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO role_admin;

-- 3.3 HAK AKSES ROLE STAFF GROOMER / MEDIS
-- Staf dapat melihat katalog, melihat & mengupdate booking/kandang, serta mencatat rekam medis
GRANT SELECT ON categories, brands, products, product_variants, services, branches, kennels, users, pets TO role_staff_groomer;
GRANT SELECT, INSERT, UPDATE ON service_bookings, pet_medical_records TO role_staff_groomer;
GRANT UPDATE ON kennels TO role_staff_groomer;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO role_staff_groomer;

-- 3.4 HAK AKSES ROLE CUSTOMER
-- Customer dapat melihat katalog, membuat booking, membuat order, ulasan, serta berlangganan
GRANT SELECT ON categories, brands, products, product_variants, services, branches, kennels, veterinarians TO role_customer;
GRANT SELECT, INSERT, UPDATE ON users, pets TO role_customer;
GRANT SELECT, INSERT ON service_bookings, orders, order_details, product_reviews, auto_subscriptions, subscription_details TO role_customer;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO role_customer;

-- 4. CONTOH IMPLEMENTASI AKA PEMBERIAN HAK TO USER SPESIFIK

-- Membuat user database fisik dan memasukkannya ke dalam Role terkait:
-- CREATE USER user_admin_pawcare WITH PASSWORD 'AdminSecurePassword123!';
-- GRANT role_admin TO user_admin_pawcare;

-- CREATE USER user_staff_budi WITH PASSWORD 'GroomerPassword123!';
-- GRANT role_staff_groomer TO user_staff_budi;


