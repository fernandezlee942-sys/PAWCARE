-- =====================================================================
-- PAWCARE - SETUP SUPABASE (jalankan SEKALI di Supabase SQL Editor)
-- Dashboard Supabase > SQL Editor > New query > paste semua > Run.
--
-- Skema + data dummy di file ini mengikuti Tabel.sql PERSIS
-- (nama tabel & kolom sama: services.harga_layanan, veterinarians
-- id_dokter/nama_dokter/no_str, kennels.nomor_kandang/status_kandang,
-- service_bookings.booking_time/total_biaya, product_reviews.ulasan,
-- subscription_details tanpa harga_satuan, dst.).
--
-- Isi file ini:
--   1) Extension pgcrypto  -> fungsi crypt() + gen_salt('bf') = BCRYPT.
--   2) Skema database      -> 18 tabel Tabel.sql (IF NOT EXISTS, jadi
--                             tabel yang sudah kamu buat tidak diubah).
--   3) Data dummy          -> data dummy Tabel.sql (20 baris per tabel);
--                             password semua user = 'password123',
--                             tersimpan sebagai HASH BCRYPT di
--                             users.password_hash.
--   4) Fungsi register_user() + login_user() -> hashing & verifikasi
--      password terjadi DI DALAM database. Frontend memanggil fungsi
--      ini lewat supabase.rpc().
--   5) RLS + policy DEMO terbuka + GRANT, supaya publishable key di
--      frontend bisa GET/POST. Untuk demo/tugas saja.
--   6) Kolom tambahan yang diminta form aplikasi: service_bookings.
--      dokter_id (pilihan dokter) + info pembeli di orders.
--
-- File ini aman dijalankan ulang (IF NOT EXISTS / ON CONFLICT
-- DO NOTHING / OR REPLACE).
--
-- CATATAN untuk yang sempat menjalankan versi sebelumnya dan GAGAL di
-- tengah (error kolom "harga" di services): 6 tabel (users, pets,
-- categories, brands, products, product_variants) sempat terisi data
-- dummy versi lama. Kalau mau isinya diganti data dummy Tabel.sql
-- yang persis, jalankan dulu baris TRUNCATE di bawah ini (hapus tanda
-- -- di depannya), baru jalankan seluruh file:
-- TRUNCATE product_variants, products, pets, users, categories, brands RESTART IDENTITY CASCADE;
-- =====================================================================

-- ==================== 1) PGCRYPTO (BCRYPT) ==========================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ==================== 2) SKEMA (persis Tabel.sql) ===================
DO $$ BEGIN CREATE TYPE enum_user_privilege AS ENUM ('admin','customer','staff_groomer'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE enum_status_akun AS ENUM ('aktif','nonaktif'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE enum_jenis_hewan AS ENUM ('Kucing','Anjing','Kelinci','Burung'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE enum_tipe_layanan AS ENUM ('Grooming','Pet Hotel','Vaksinasi','Konsultasi'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE enum_status_kandang AS ENUM ('tersedia','terisi','perawatan'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE enum_status_booking AS ENUM ('menunggu_konfirmasi','diterima','sedang_digrooming','menginap','selesai'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE enum_status_order AS ENUM ('menunggu_pembayaran','diproses','dikirim','selesai','dibatalkan'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE enum_status_langganan AS ENUM ('aktif','dijeda','dibatalakan'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS users (
    id_user SERIAL PRIMARY KEY,
    nama_lengkap VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    no_hp VARCHAR(20),
    alamat TEXT,
    user_privilege enum_user_privilege DEFAULT 'customer',
    status_akun enum_status_akun DEFAULT 'aktif',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    avatar_url TEXT
);

CREATE TABLE IF NOT EXISTS pets (
    id_pet SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    nama_hewan VARCHAR(50) NOT NULL,
    jenis_hewan enum_jenis_hewan NOT NULL,
    ras VARCHAR(50),
    jenis_kelamin VARCHAR(10),
    tanggal_lahir DATE,
    berat_kg DECIMAL(5,2),
    alergi TEXT,
    catatan_khusus TEXT
);

CREATE TABLE IF NOT EXISTS categories (
    id_category SERIAL PRIMARY KEY,
    nama_kategori VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS brands (
    id_brand SERIAL PRIMARY KEY,
    nama_brand VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id_product SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES categories(id_category) ON DELETE RESTRICT,
    brand_id INT NOT NULL REFERENCES brands(id_brand) ON DELETE RESTRICT,
    nama_produk VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    aturan_dosis_pakai TEXT
);

CREATE TABLE IF NOT EXISTS wishlists (
    id_wishlist SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES products(id_product) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS product_variants (
    id_variant SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id_product) ON DELETE CASCADE,
    sku VARCHAR(50) UNIQUE NOT NULL,
    nama_varian VARCHAR(50) NOT NULL,
    harga DECIMAL(12,2) NOT NULL,
    stok INT DEFAULT 0,
    tanggal_kadaluarsa DATE,
    berat_gram INT
);

CREATE TABLE IF NOT EXISTS services (
    id_service SERIAL PRIMARY KEY,
    nama_layanan VARCHAR(100) NOT NULL,
    tipe_layanan enum_tipe_layanan NOT NULL,
    harga_layanan DECIMAL(12,2) NOT NULL,
    durasi_menit INT
);

CREATE TABLE IF NOT EXISTS branches (
    id_branch SERIAL PRIMARY KEY,
    nama_cabang VARCHAR(100) NOT NULL,
    alamat TEXT,
    kota VARCHAR(50),
    no_telepon VARCHAR(20),
    kapasitas_kandang INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS veterinarians (
    id_dokter SERIAL PRIMARY KEY,
    nama_dokter VARCHAR(100) NOT NULL,
    no_str VARCHAR(50) UNIQUE NOT NULL,
    no_telepon VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS kennels (
    id_kennel SERIAL PRIMARY KEY,
    branch_id INT NOT NULL REFERENCES branches(id_branch) ON DELETE CASCADE,
    nomor_kandang VARCHAR(20) NOT NULL,
    tipe_kandang VARCHAR(50),
    status_kandang enum_status_kandang DEFAULT 'tersedia'
);

CREATE TABLE IF NOT EXISTS auto_subscriptions (
    id_subscription SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    pet_id INT NOT NULL REFERENCES pets(id_pet) ON DELETE CASCADE,
    frekuensi_pengiriman VARCHAR(50) NOT NULL,
    next_delivery_date DATE,
    status_langganan enum_status_langganan DEFAULT 'aktif'
);

CREATE TABLE IF NOT EXISTS subscription_details (
    id_subscription_detail SERIAL PRIMARY KEY,
    subscription_id INT NOT NULL REFERENCES auto_subscriptions(id_subscription) ON DELETE CASCADE,
    variant_id INT NOT NULL REFERENCES product_variants(id_variant) ON DELETE RESTRICT,
    jumlah INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS service_bookings (
    id_booking SERIAL PRIMARY KEY,
    booking_code VARCHAR(30) UNIQUE NOT NULL,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    pet_id INT NOT NULL REFERENCES pets(id_pet) ON DELETE CASCADE,
    service_id INT NOT NULL REFERENCES services(id_service) ON DELETE RESTRICT,
    branch_id INT NOT NULL REFERENCES branches(id_branch) ON DELETE RESTRICT,
    kennel_id INT REFERENCES kennels(id_kennel) ON DELETE SET NULL,
    dokter_id INT REFERENCES veterinarians(id_dokter),
    booking_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    total_biaya DECIMAL(12,2) NOT NULL,
    status_booking enum_status_booking DEFAULT 'menunggu_konfirmasi'
);

CREATE TABLE IF NOT EXISTS pet_medical_records (
    id_medical_record SERIAL PRIMARY KEY,
    pet_id INT NOT NULL REFERENCES pets(id_pet) ON DELETE CASCADE,
    booking_id INT REFERENCES service_bookings(id_booking) ON DELETE SET NULL,
    dokter_id INT NOT NULL REFERENCES veterinarians(id_dokter) ON DELETE RESTRICT,
    diagnosis TEXT,
    resep_obat TEXT,
    tindakan TEXT,
    record_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_reviews (
    id_review SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id_product) ON DELETE CASCADE,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    ulasan TEXT,
    tanggal_ulasan TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id_order SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id_user) ON DELETE CASCADE,
    subscription_id INT REFERENCES auto_subscriptions(id_subscription) ON DELETE SET NULL,
    tanggal_order TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_harga DECIMAL(12,2) NOT NULL,
    status_order enum_status_order DEFAULT 'menunggu_pembayaran',
    nama_penerima VARCHAR(100),
    no_hp_penerima VARCHAR(20),
    alamat_pengiriman TEXT,
    metode_pembayaran VARCHAR(50),
    ongkir INT DEFAULT 0,
    diskon INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS order_details (
    id_order_detail SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id_order) ON DELETE CASCADE,
    variant_id INT NOT NULL REFERENCES product_variants(id_variant) ON DELETE RESTRICT,
    jumlah INT NOT NULL DEFAULT 1,
    harga_satuan DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL
);

-- ==================== 3) DATA DUMMY (dari Tabel.sql) ================
-- Password semua user dummy = 'password123', disimpan sebagai hash
-- bcrypt: crypt('password123', gen_salt('bf', 10)) -> '$2a$10$...'
INSERT INTO users (id_user, nama_lengkap, email, password_hash, no_hp, alamat, user_privilege, status_akun) VALUES
(1,'Andi Saputra','andi@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567801','Medan','admin','aktif'),
(2,'Budi Santoso','budi@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567802','Jakarta','customer','aktif'),
(3,'Citra Dewi','citra@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567803','Bandung','customer','aktif'),
(4,'Deni Pratama','deni@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567804','Surabaya','staff_groomer','aktif'),
(5,'Eka Putri','eka@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567805','Medan','customer','aktif'),
(6,'Fajar Nugroho','fajar@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567806','Yogyakarta','customer','aktif'),
(7,'Gina Maharani','gina@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567807','Semarang','customer','aktif'),
(8,'Hendra Wijaya','hendra@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567808','Medan','staff_groomer','aktif'),
(9,'Intan Permata','intan@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567809','Jakarta','customer','aktif'),
(10,'Joko Susilo','joko@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567810','Bandung','customer','nonaktif'),
(11,'Kevin Alexander','kevin@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567811','Medan','customer','aktif'),
(12,'Lina Marlina','lina@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567812','Bogor','customer','aktif'),
(13,'Maya Sari','maya@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567813','Medan','customer','aktif'),
(14,'Nanda Putra','nanda@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567814','Malang','staff_groomer','aktif'),
(15,'Oscar Fernando','oscar@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567815','Jakarta','customer','aktif'),
(16,'Putri Amelia','putri@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567816','Medan','customer','aktif'),
(17,'Rizky Ramadhan','rizky@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567817','Depok','customer','aktif'),
(18,'Salsa Nabila','salsa@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567818','Medan','customer','nonaktif'),
(19,'Tono Haryanto','tono@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567819','Bekasi','customer','aktif'),
(20,'Umi Kalsum','umi@gmail.com',crypt('password123', gen_salt('bf', 10)),'081234567820','Medan','customer','aktif')
ON CONFLICT (id_user) DO NOTHING;

INSERT INTO pets (id_pet, user_id, nama_hewan, jenis_hewan, ras, jenis_kelamin, tanggal_lahir, berat_kg, alergi, catatan_khusus) VALUES
(1,1,'Milo','Kucing','Persia','Jantan','2022-01-10',4.50,'Tidak ada','Suka makanan ikan'),
(2,2,'Luna','Kucing','Anggora','Betina','2021-05-12',3.80,'Debu','Perlu sampo khusus'),
(3,3,'Bruno','Anjing','Golden Retriever','Jantan','2020-03-15',25.50,'Tidak ada','Aktif'),
(4,4,'Coco','Kelinci','Holland Lop','Betina','2023-02-10',1.50,'Tidak ada','Mudah stres'),
(5,5,'Kiko','Burung','Lovebird','Jantan','2022-06-20',0.10,NULL,'Suka berkicau'),
(6,6,'Max','Anjing','Bulldog','Jantan','2021-08-11',18.00,'Ayam','Alergi protein ayam'),
(7,7,'Mimi','Kucing','Persia','Betina','2022-09-10',4.00,NULL,'Bulu panjang'),
(8,8,'Rocky','Anjing','Poodle','Jantan','2023-01-01',7.50,NULL,'Perlu grooming rutin'),
(9,9,'Snowy','Kelinci','Anggora','Betina','2023-04-05',1.80,NULL,'Bulu tebal'),
(10,10,'Oreo','Kucing','Domestik','Jantan','2021-12-12',3.50,'Susu','Tidak boleh susu'),
(11,11,'Chiko','Burung','Kenari','Jantan','2022-07-07',0.15,NULL,'Perlu kandang bersih'),
(12,12,'Bella','Anjing','Shih Tzu','Betina','2020-11-11',6.00,NULL,'Rutin potong bulu'),
(13,13,'Simba','Kucing','Maine Coon','Jantan','2021-10-10',6.50,NULL,'Bulu panjang'),
(14,14,'Mochi','Kelinci','Mini Rex','Betina','2023-05-05',1.20,NULL,'Suka wortel'),
(15,15,'Leo','Kucing','Bengal','Jantan','2022-02-02',5.00,NULL,'Aktif bermain'),
(16,16,'Daisy','Anjing','Beagle','Betina','2021-03-03',12.00,NULL,'Suka berjalan'),
(17,17,'Piko','Burung','Parkit','Jantan','2022-08-08',0.12,NULL,'Perlu vitamin'),
(18,18,'Nala','Kucing','Ragdoll','Betina','2022-04-04',4.80,NULL,'Bulu sensitif'),
(19,19,'Bobby','Anjing','Labrador','Jantan','2020-06-06',28.00,NULL,'Aktif'),
(20,20,'Cici','Kucing','Scottish Fold','Betina','2023-07-07',3.20,NULL,'Perlu pemeriksaan rutin')
ON CONFLICT (id_pet) DO NOTHING;

INSERT INTO categories (id_category, nama_kategori) VALUES
(1,'Makanan Hewan'),(2,'Minuman Hewan'),(3,'Shampoo'),(4,'Vitamin'),(5,'Obat Hewan'),
(6,'Pasir Kucing'),(7,'Perawatan Bulu'),(8,'Aksesoris'),(9,'Mainan Hewan'),(10,'Kandang'),
(11,'Peralatan Grooming'),(12,'Snack Hewan'),(13,'Suplemen'),(14,'Pembersih Kandang'),(15,'Vitamin Kucing'),
(16,'Vitamin Anjing'),(17,'Makanan Kelinci'),(18,'Makanan Burung'),(19,'Peralatan Makan'),(20,'Perawatan Gigi')
ON CONFLICT (id_category) DO NOTHING;

INSERT INTO brands (id_brand, nama_brand) VALUES
(1,'Royal Canin'),(2,'Whiskas'),(3,'Pedigree'),(4,'Me-O'),(5,'Pro Plan'),
(6,'Hills'),(7,'Sheba'),(8,'Equilibrio'),(9,'Bolt'),(10,'Friskies'),
(11,'Oral Care'),(12,'Pet Republic'),(13,'Bio Groom'),(14,'Virbac'),(15,'Drontal'),
(16,'Nutriplus'),(17,'SmartHeart'),(18,'Nature Bridge'),(19,'Happy Cat'),(20,'Fancy Feast')
ON CONFLICT (id_brand) DO NOTHING;

-- Produk dummy Tabel.sql ada 19; baris ke-20 ditambah supaya
-- product_variants #20 & order_details yang merujuknya valid.
INSERT INTO products (id_product, category_id, brand_id, nama_produk, deskripsi, aturan_dosis_pakai) VALUES
(1,1,1,'Royal Canin Persian','Makanan kucing Persia','Sesuai berat badan'),
(2,1,2,'Whiskas Tuna','Makanan kucing rasa tuna','Sesuai petunjuk kemasan'),
(3,1,3,'Pedigree Adult','Makanan anjing dewasa','Sesuai berat badan'),
(4,3,13,'Bio Groom Shampoo','Shampoo hewan','Gunakan saat mandi'),
(5,4,16,'Vitamin Pet','Vitamin hewan peliharaan','Ikuti label produk'),
(6,5,14,'Pet Antiseptic','Antiseptik hewan','Sesuai arahan dokter'),
(7,6,12,'Cat Litter','Pasir kucing','Ganti secara berkala'),
(8,7,13,'Coat Conditioner','Kondisioner bulu','Gunakan setelah shampoo'),
(9,8,12,'Pet Collar','Kalung hewan','Gunakan sesuai ukuran'),
(10,9,12,'Pet Ball','Bola mainan hewan','Gunakan saat bermain'),
(11,10,12,'Pet Cage','Kandang hewan','Sesuaikan ukuran hewan'),
(12,11,13,'Grooming Brush','Sikat bulu hewan','Gunakan secara rutin'),
(13,12,7,'Sheba Snack','Snack kucing','Berikan secukupnya'),
(14,13,5,'Pro Plan Supplement','Suplemen hewan','Ikuti petunjuk kemasan'),
(15,14,12,'Cage Cleaner','Pembersih kandang','Gunakan sesuai petunjuk'),
(16,15,2,'Whiskas Vitamin','Vitamin kucing','Ikuti petunjuk kemasan'),
(17,16,3,'Pedigree Vitamin','Vitamin anjing','Ikuti petunjuk kemasan'),
(18,17,18,'Rabbit Food','Makanan kelinci','Berikan sesuai kebutuhan'),
(19,18,12,'Bird Food','Makanan burung','Berikan setiap hari'),
(20,19,12,'Pet Bowl','Tempat makan hewan','Cuci secara rutin')
ON CONFLICT (id_product) DO NOTHING;

INSERT INTO product_variants (id_variant, product_id, sku, nama_varian, harga, stok, tanggal_kadaluarsa, berat_gram) VALUES
(1,1,'SKU001','400 gram',85000,50,'2027-12-31',400),
(2,2,'SKU002','1 kg',65000,40,'2027-11-30',1000),
(3,3,'SKU003','3 kg',180000,30,'2027-10-31',3000),
(4,4,'SKU004','250 ml',95000,25,'2027-09-30',250),
(5,5,'SKU005','100 ml',75000,45,'2027-12-31',100),
(6,6,'SKU006','100 ml',55000,35,'2027-08-31',100),
(7,7,'SKU007','5 liter',120000,20,'2028-01-31',5000),
(8,8,'SKU008','200 ml',85000,25,'2027-12-31',200),
(9,9,'SKU009','Small',25000,60,NULL,NULL),
(10,10,'SKU010','Medium',30000,50,NULL,NULL),
(11,11,'SKU011','Large',250000,10,NULL,NULL),
(12,12,'SKU012','Standard',45000,30,NULL,NULL),
(13,13,'SKU013','100 gram',35000,45,'2027-11-30',100),
(14,14,'SKU014','250 gram',95000,20,'2027-10-31',250),
(15,15,'SKU015','500 ml',65000,30,'2027-12-31',500),
(16,16,'SKU016','60 tablet',85000,25,'2027-09-30',100),
(17,17,'SKU017','100 ml',70000,25,'2027-08-31',100),
(18,18,'SKU018','1 kg',45000,40,'2027-12-31',1000),
(19,19,'SKU019','500 gram',30000,50,'2027-12-31',500),
(20,20,'SKU020','Double Bowl',55000,30,NULL,NULL)
ON CONFLICT (id_variant) DO NOTHING;

INSERT INTO services (id_service, nama_layanan, tipe_layanan, harga_layanan, durasi_menit) VALUES
(1,'Grooming Basic','Grooming',75000,60),
(2,'Grooming Premium','Grooming',150000,120),
(3,'Grooming Kucing','Grooming',100000,90),
(4,'Grooming Anjing','Grooming',125000,90),
(5,'Pet Hotel Harian','Pet Hotel',100000,1440),
(6,'Pet Hotel Premium','Pet Hotel',175000,1440),
(7,'Vaksin Rabies','Vaksinasi',150000,30),
(8,'Vaksin Tricat','Vaksinasi',200000,30),
(9,'Vaksin Parvo','Vaksinasi',225000,30),
(10,'Konsultasi Umum','Konsultasi',75000,30),
(11,'Konsultasi Kulit','Konsultasi',100000,45),
(12,'Grooming Kelinci','Grooming',85000,60),
(13,'Grooming Burung','Grooming',65000,45),
(14,'Pet Hotel Kucing','Pet Hotel',90000,1440),
(15,'Pet Hotel Anjing','Pet Hotel',125000,1440),
(16,'Vaksin Kombinasi','Vaksinasi',250000,30),
(17,'Konsultasi Nutrisi','Konsultasi',85000,30),
(18,'Grooming Anti Kutu','Grooming',175000,120),
(19,'Konsultasi Gigi','Konsultasi',95000,30),
(20,'Grooming Express','Grooming',50000,30)
ON CONFLICT (id_service) DO NOTHING;

INSERT INTO branches (id_branch, nama_cabang, alamat, kota, no_telepon, kapasitas_kandang) VALUES
(1,'PawCare Medan 1','Jl. Gatot Subroto','Medan','061111111',10),
(2,'PawCare Medan 2','Jl. Setia Budi','Medan','061111112',12),
(3,'PawCare Jakarta 1','Jl. Sudirman','Jakarta','021111111',15),
(4,'PawCare Jakarta 2','Jl. Kemang','Jakarta','021111112',10),
(5,'PawCare Bandung 1','Jl. Dago','Bandung','022111111',12),
(6,'PawCare Surabaya 1','Jl. Darmo','Surabaya','031111111',10),
(7,'PawCare Semarang','Jl. Pemuda','Semarang','024111111',8),
(8,'PawCare Yogyakarta','Jl. Malioboro','Yogyakarta','027411111',10),
(9,'PawCare Bogor','Jl. Pajajaran','Bogor','025111111',8),
(10,'PawCare Malang','Jl. Ijen','Malang','034111111',10),
(11,'PawCare Medan 3','Jl. Ring Road','Medan','061111113',15),
(12,'PawCare Depok','Jl. Margonda','Depok','021111113',10),
(13,'PawCare Bekasi','Jl. Ahmad Yani','Bekasi','021111114',10),
(14,'PawCare Tangerang','Jl. BSD','Tangerang','021111115',12),
(15,'PawCare Bali','Jl. Kuta','Denpasar','036111111',10),
(16,'PawCare Palembang','Jl. Sudirman','Palembang','071111111',10),
(17,'PawCare Pekanbaru','Jl. Sudirman','Pekanbaru','076111111',8),
(18,'PawCare Makassar','Jl. Urip','Makassar','041111111',10),
(19,'PawCare Solo','Jl. Slamet Riyadi','Solo','027111111',8),
(20,'PawCare Padang','Jl. Khatib Sulaiman','Padang','075111111',8)
ON CONFLICT (id_branch) DO NOTHING;

INSERT INTO veterinarians (id_dokter, nama_dokter, no_str, no_telepon) VALUES
(1,'Drh. Ahmad','STR001','081300000001'),
(2,'Drh. Bunga','STR002','081300000002'),
(3,'Drh. Candra','STR003','081300000003'),
(4,'Drh. Dinda','STR004','081300000004'),
(5,'Drh. Eka','STR005','081300000005'),
(6,'Drh. Farhan','STR006','081300000006'),
(7,'Drh. Gina','STR007','081300000007'),
(8,'Drh. Hendra','STR008','081300000008'),
(9,'Drh. Indah','STR009','081300000009'),
(10,'Drh. Juna','STR010','081300000010'),
(11,'Drh. Kiki','STR011','081300000011'),
(12,'Drh. Lala','STR012','081300000012'),
(13,'Drh. Maya','STR013','081300000013'),
(14,'Drh. Niko','STR014','081300000014'),
(15,'Drh. Oki','STR015','081300000015'),
(16,'Drh. Putra','STR016','081300000016'),
(17,'Drh. Rina','STR017','081300000017'),
(18,'Drh. Sinta','STR018','081300000018'),
(19,'Drh. Taufik','STR019','081300000019'),
(20,'Drh. Vina','STR020','081300000020')
ON CONFLICT (id_dokter) DO NOTHING;

INSERT INTO kennels (id_kennel, branch_id, nomor_kandang, tipe_kandang, status_kandang) VALUES
(1,1,'K001','Kucing','tersedia'),
(2,1,'K002','Anjing','terisi'),
(3,2,'K003','Kucing','tersedia'),
(4,2,'K004','Anjing','perawatan'),
(5,3,'K005','Kucing','terisi'),
(6,3,'K006','Anjing','tersedia'),
(7,4,'K007','Kelinci','tersedia'),
(8,4,'K008','Burung','terisi'),
(9,5,'K009','Kucing','tersedia'),
(10,5,'K010','Anjing','terisi'),
(11,6,'K011','Kelinci','tersedia'),
(12,6,'K012','Burung','perawatan'),
(13,7,'K013','Kucing','tersedia'),
(14,8,'K014','Anjing','terisi'),
(15,9,'K015','Kelinci','tersedia'),
(16,10,'K016','Kucing','terisi'),
(17,11,'K017','Anjing','tersedia'),
(18,12,'K018','Burung','tersedia'),
(19,13,'K019','Kucing','perawatan'),
(20,14,'K020','Anjing','terisi')
ON CONFLICT (id_kennel) DO NOTHING;

INSERT INTO auto_subscriptions (id_subscription, user_id, pet_id, frekuensi_pengiriman, next_delivery_date, status_langganan) VALUES
(1,1,1,'Bulanan','2026-12-01','aktif'),
(2,2,2,'Mingguan','2026-11-20','aktif'),
(3,3,3,'Bulanan','2026-12-05','aktif'),
(4,4,4,'Bulanan','2026-12-10','dijeda'),
(5,5,5,'Mingguan','2026-11-18','aktif'),
(6,6,6,'Bulanan','2026-12-15','aktif'),
(7,7,7,'Bulanan','2026-12-20','aktif'),
(8,8,8,'Mingguan','2026-11-22','aktif'),
(9,9,9,'Bulanan','2026-12-25','aktif'),
(10,10,10,'Bulanan','2026-12-01','dibatalakan'),
(11,11,11,'Mingguan','2026-11-25','aktif'),
(12,12,12,'Bulanan','2026-12-03','aktif'),
(13,13,13,'Bulanan','2026-12-08','aktif'),
(14,14,14,'Mingguan','2026-11-28','aktif'),
(15,15,15,'Bulanan','2026-12-12','aktif'),
(16,16,16,'Bulanan','2026-12-17','aktif'),
(17,17,17,'Mingguan','2026-11-30','dijeda'),
(18,18,18,'Bulanan','2026-12-22','aktif'),
(19,19,19,'Bulanan','2026-12-27','aktif'),
(20,20,20,'Mingguan','2026-11-29','aktif')
ON CONFLICT (id_subscription) DO NOTHING;

INSERT INTO subscription_details (id_subscription_detail, subscription_id, variant_id, jumlah) VALUES
(1,1,1,2),(2,2,2,1),(3,3,3,1),(4,4,4,2),(5,5,5,1),
(6,6,6,2),(7,7,7,1),(8,8,8,1),(9,9,9,2),(10,10,10,1),
(11,11,11,1),(12,12,12,2),(13,13,13,1),(14,14,14,1),(15,15,15,2),
(16,16,16,1),(17,17,17,1),(18,18,18,2),(19,19,19,1),(20,20,20,1)
ON CONFLICT (id_subscription_detail) DO NOTHING;

INSERT INTO service_bookings (id_booking, booking_code, user_id, pet_id, service_id, branch_id, kennel_id, booking_time, check_in_time, check_out_time, total_biaya, status_booking) VALUES
(1,'BKG001',1,1,1,1,NULL,'2026-11-01 09:00',NULL,NULL,75000,'selesai'),
(2,'BKG002',2,2,2,1,NULL,'2026-11-02 10:00',NULL,NULL,150000,'selesai'),
(3,'BKG003',3,3,5,2,3,'2026-11-03 08:00','2026-11-03 09:00',NULL,100000,'menginap'),
(4,'BKG004',4,4,12,2,NULL,'2026-11-04 11:00',NULL,NULL,85000,'diterima'),
(5,'BKG005',5,5,13,3,NULL,'2026-11-05 09:00',NULL,NULL,65000,'selesai'),
(6,'BKG006',6,6,4,3,NULL,'2026-11-06 10:00',NULL,NULL,125000,'selesai'),
(7,'BKG007',7,7,3,4,NULL,'2026-11-07 09:00',NULL,NULL,100000,'selesai'),
(8,'BKG008',8,8,6,4,7,'2026-11-08 08:00','2026-11-08 09:00',NULL,175000,'menginap'),
(9,'BKG009',9,9,12,5,NULL,'2026-11-09 11:00',NULL,NULL,85000,'diterima'),
(10,'BKG010',10,10,10,5,NULL,'2026-11-10 13:00',NULL,NULL,75000,'menunggu_konfirmasi'),
(11,'BKG011',11,11,13,6,NULL,'2026-11-11 09:00',NULL,NULL,65000,'selesai'),
(12,'BKG012',12,12,7,6,NULL,'2026-11-12 10:00',NULL,NULL,150000,'selesai'),
(13,'BKG013',13,13,18,7,NULL,'2026-11-13 09:00',NULL,NULL,175000,'sedang_digrooming'),
(14,'BKG014',14,14,12,8,NULL,'2026-11-14 11:00',NULL,NULL,85000,'diterima'),
(15,'BKG015',15,15,14,9,15,'2026-11-15 08:00','2026-11-15 09:00',NULL,90000,'menginap'),
(16,'BKG016',16,16,15,10,16,'2026-11-16 08:00','2026-11-16 09:00',NULL,125000,'menginap'),
(17,'BKG017',17,17,10,11,NULL,'2026-11-17 10:00',NULL,NULL,75000,'menunggu_konfirmasi'),
(18,'BKG018',18,18,8,12,NULL,'2026-11-18 09:00',NULL,NULL,200000,'diterima'),
(19,'BKG019',19,19,4,13,NULL,'2026-11-19 10:00',NULL,NULL,125000,'selesai'),
(20,'BKG020',20,20,3,14,NULL,'2026-11-20 09:00',NULL,NULL,100000,'sedang_digrooming')
ON CONFLICT (id_booking) DO NOTHING;

INSERT INTO pet_medical_records (id_medical_record, pet_id, booking_id, dokter_id, diagnosis, resep_obat, tindakan, record_date) VALUES
(1,1,1,1,'Kulit sehat','Tidak ada','Pemeriksaan umum','2026-11-01 10:00'),
(2,2,2,2,'Bulu rontok ringan','Vitamin bulu','Pemeriksaan kulit','2026-11-02 11:00'),
(3,3,3,3,'Kondisi sehat','Tidak ada','Pemeriksaan umum','2026-11-03 10:00'),
(4,4,4,4,'Kondisi sehat','Tidak ada','Pemeriksaan fisik','2026-11-04 12:00'),
(5,5,5,5,'Kondisi sehat','Vitamin burung','Pemeriksaan umum','2026-11-05 10:00'),
(6,6,6,6,'Alergi makanan','Obat sesuai resep','Pemeriksaan alergi','2026-11-06 11:00'),
(7,7,7,7,'Kondisi sehat','Tidak ada','Pemeriksaan umum','2026-11-07 10:00'),
(8,8,8,8,'Kondisi sehat','Tidak ada','Pemeriksaan fisik','2026-11-08 10:00'),
(9,9,9,9,'Kondisi sehat','Tidak ada','Pemeriksaan umum','2026-11-09 12:00'),
(10,10,10,10,'Gangguan pencernaan ringan','Obat sesuai resep','Pemeriksaan pencernaan','2026-11-10 14:00'),
(11,11,11,11,'Kondisi sehat','Vitamin burung','Pemeriksaan umum','2026-11-11 10:00'),
(12,12,12,12,'Kondisi sehat','Tidak ada','Pemeriksaan vaksin','2026-11-12 11:00'),
(13,13,13,13,'Bulu kusut','Tidak ada','Pemeriksaan kulit','2026-11-13 10:00'),
(14,14,14,14,'Kondisi sehat','Tidak ada','Pemeriksaan umum','2026-11-14 12:00'),
(15,15,15,15,'Kondisi sehat','Tidak ada','Pemeriksaan umum','2026-11-15 10:00'),
(16,16,16,16,'Kondisi sehat','Tidak ada','Pemeriksaan fisik','2026-11-16 10:00'),
(17,17,17,17,'Kekurangan vitamin','Vitamin burung','Pemeriksaan nutrisi','2026-11-17 11:00'),
(18,18,18,18,'Kondisi sehat','Tidak ada','Vaksinasi','2026-11-18 10:00'),
(19,19,19,19,'Kondisi sehat','Tidak ada','Pemeriksaan umum','2026-11-19 11:00'),
(20,20,20,20,'Kondisi sehat','Tidak ada','Pemeriksaan umum','2026-11-20 10:00')
ON CONFLICT (id_medical_record) DO NOTHING;

INSERT INTO product_reviews (id_review, product_id, user_id, rating, ulasan, tanggal_ulasan) VALUES
(1,1,1,5,'Kualitas makanan sangat bagus','2026-11-01 10:00'),
(2,2,2,4,'Kucing saya menyukainya','2026-11-02 10:00'),
(3,3,3,5,'Cocok untuk anjing dewasa','2026-11-03 10:00'),
(4,4,4,4,'Shampoo wangi dan lembut','2026-11-04 10:00'),
(5,5,5,5,'Vitamin berkualitas','2026-11-05 10:00'),
(6,6,6,4,'Produk cukup bagus','2026-11-06 10:00'),
(7,7,7,5,'Pasir mudah dibersihkan','2026-11-07 10:00'),
(8,8,8,4,'Bulu hewan menjadi lembut','2026-11-08 10:00'),
(9,9,9,5,'Kalung sangat bagus','2026-11-09 10:00'),
(10,10,10,4,'Mainan disukai hewan','2026-11-10 10:00'),
(11,11,11,5,'Kandang cukup kuat','2026-11-11 10:00'),
(12,12,12,4,'Sikat nyaman digunakan','2026-11-12 10:00'),
(13,13,13,5,'Snack disukai kucing','2026-11-13 10:00'),
(14,14,14,4,'Suplemen bagus','2026-11-14 10:00'),
(15,15,15,5,'Pembersih kandang efektif','2026-11-15 10:00'),
(16,16,16,4,'Vitamin cukup baik','2026-11-16 10:00'),
(17,17,17,5,'Mudah diberikan','2026-11-17 10:00'),
(18,18,18,4,'Kelinci menyukai makanan ini','2026-11-18 10:00'),
(19,19,19,5,'Pakan burung bagus','2026-11-19 10:00'),
(20,20,20,4,'Tempat makan berkualitas','2026-11-20 10:00')
ON CONFLICT (id_review) DO NOTHING;

INSERT INTO orders (id_order, user_id, subscription_id, tanggal_order, total_harga, status_order) VALUES
(1,1,1,'2026-11-01 10:00',170000,'selesai'),
(2,2,2,'2026-11-02 10:00',65000,'selesai'),
(3,3,3,'2026-11-03 10:00',180000,'dikirim'),
(4,4,4,'2026-11-04 10:00',190000,'diproses'),
(5,5,5,'2026-11-05 10:00',75000,'selesai'),
(6,6,6,'2026-11-06 10:00',110000,'menunggu_pembayaran'),
(7,7,7,'2026-11-07 10:00',120000,'selesai'),
(8,8,8,'2026-11-08 10:00',85000,'dikirim'),
(9,9,9,'2026-11-09 10:00',50000,'diproses'),
(10,10,10,'2026-11-10 10:00',30000,'dibatalkan'),
(11,11,11,'2026-11-11 10:00',250000,'selesai'),
(12,12,12,'2026-11-12 10:00',90000,'dikirim'),
(13,13,13,'2026-11-13 10:00',70000,'selesai'),
(14,14,14,'2026-11-14 10:00',95000,'diproses'),
(15,15,15,'2026-11-15 10:00',130000,'selesai'),
(16,16,16,'2026-11-16 10:00',85000,'menunggu_pembayaran'),
(17,17,17,'2026-11-17 10:00',70000,'selesai'),
(18,18,18,'2026-11-18 10:00',90000,'dikirim'),
(19,19,19,'2026-11-19 10:00',30000,'diproses'),
(20,20,20,'2026-11-20 10:00',55000,'selesai')
ON CONFLICT (id_order) DO NOTHING;

INSERT INTO order_details (id_order_detail, order_id, variant_id, jumlah, harga_satuan, subtotal) VALUES
(1,1,1,2,85000,170000),
(2,2,2,1,65000,65000),
(3,3,3,1,180000,180000),
(4,4,4,2,95000,190000),
(5,5,5,1,75000,75000),
(6,6,6,2,55000,110000),
(7,7,7,1,120000,120000),
(8,8,8,1,85000,85000),
(9,9,9,2,25000,50000),
(10,10,10,1,30000,30000),
(11,11,11,1,250000,250000),
(12,12,12,2,45000,90000),
(13,13,17,1,70000,70000),
(14,14,14,1,95000,95000),
(15,15,15,2,65000,130000),
(16,16,16,1,85000,85000),
(17,17,17,1,70000,70000),
(18,18,18,2,45000,90000),
(19,19,19,1,30000,30000),
(20,20,20,1,55000,55000)
ON CONFLICT (id_order_detail) DO NOTHING;

-- Samakan sequence SERIAL dengan id terbesar hasil seed di atas.
SELECT setval(pg_get_serial_sequence('users','id_user'), (SELECT MAX(id_user) FROM users));
SELECT setval(pg_get_serial_sequence('pets','id_pet'), (SELECT MAX(id_pet) FROM pets));
SELECT setval(pg_get_serial_sequence('categories','id_category'), (SELECT MAX(id_category) FROM categories));
SELECT setval(pg_get_serial_sequence('brands','id_brand'), (SELECT MAX(id_brand) FROM brands));
SELECT setval(pg_get_serial_sequence('products','id_product'), (SELECT MAX(id_product) FROM products));
SELECT setval(pg_get_serial_sequence('product_variants','id_variant'), (SELECT MAX(id_variant) FROM product_variants));
SELECT setval(pg_get_serial_sequence('services','id_service'), (SELECT MAX(id_service) FROM services));
SELECT setval(pg_get_serial_sequence('branches','id_branch'), (SELECT MAX(id_branch) FROM branches));
SELECT setval(pg_get_serial_sequence('veterinarians','id_dokter'), (SELECT MAX(id_dokter) FROM veterinarians));
SELECT setval(pg_get_serial_sequence('kennels','id_kennel'), (SELECT MAX(id_kennel) FROM kennels));
SELECT setval(pg_get_serial_sequence('auto_subscriptions','id_subscription'), (SELECT MAX(id_subscription) FROM auto_subscriptions));
SELECT setval(pg_get_serial_sequence('subscription_details','id_subscription_detail'), (SELECT MAX(id_subscription_detail) FROM subscription_details));
SELECT setval(pg_get_serial_sequence('service_bookings','id_booking'), (SELECT MAX(id_booking) FROM service_bookings));
SELECT setval(pg_get_serial_sequence('pet_medical_records','id_medical_record'), (SELECT MAX(id_medical_record) FROM pet_medical_records));
SELECT setval(pg_get_serial_sequence('product_reviews','id_review'), (SELECT MAX(id_review) FROM product_reviews));
SELECT setval(pg_get_serial_sequence('orders','id_order'), (SELECT MAX(id_order) FROM orders));
SELECT setval(pg_get_serial_sequence('order_details','id_order_detail'), (SELECT MAX(id_order_detail) FROM order_details));

-- ============ 4) REGISTER & LOGIN (BCRYPT DI DATABASE) ==============
CREATE OR REPLACE FUNCTION register_user(p_nama TEXT, p_email TEXT, p_password TEXT, p_no_hp TEXT, p_alamat TEXT, p_privilege TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE v_user users%ROWTYPE;
BEGIN
  IF EXISTS (SELECT 1 FROM users WHERE lower(email) = lower(p_email)) THEN
    RETURN jsonb_build_object('ok', false, 'msg', 'Email sudah terdaftar. Silakan login.');
  END IF;
  INSERT INTO users (nama_lengkap, email, password_hash, no_hp, alamat, user_privilege)
  VALUES (
    p_nama,
    p_email,
    extensions.crypt(p_password, extensions.gen_salt('bf', 10)),
    NULLIF(p_no_hp, ''),
    NULLIF(p_alamat, ''),
    COALESCE(NULLIF(p_privilege, ''), 'customer')::enum_user_privilege
  )
  RETURNING * INTO v_user;
  RETURN jsonb_build_object('ok', true, 'user', jsonb_build_object(
    'id_user', v_user.id_user,
    'nama_lengkap', v_user.nama_lengkap,
    'email', v_user.email,
    'no_hp', v_user.no_hp,
    'alamat', v_user.alamat,
    'user_privilege', v_user.user_privilege,
    'status_akun', v_user.status_akun,
    'avatar_url', v_user.avatar_url
  ));
END;
$$;

CREATE OR REPLACE FUNCTION login_user(p_email TEXT, p_password TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE v_user users%ROWTYPE;
BEGIN
  SELECT * INTO v_user FROM users WHERE lower(email) = lower(p_email);
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'msg', 'Email tidak ditemukan.');
  END IF;
  IF v_user.status_akun <> 'aktif' THEN
    RETURN jsonb_build_object('ok', false, 'msg', 'Akun nonaktif. Hubungi admin.');
  END IF;
  IF v_user.password_hash <> extensions.crypt(p_password, v_user.password_hash) THEN
    RETURN jsonb_build_object('ok', false, 'msg', 'Password salah.');
  END IF;
  UPDATE users SET last_login = now() WHERE id_user = v_user.id_user;
  RETURN jsonb_build_object('ok', true, 'user', jsonb_build_object(
    'id_user', v_user.id_user,
    'nama_lengkap', v_user.nama_lengkap,
    'email', v_user.email,
    'no_hp', v_user.no_hp,
    'alamat', v_user.alamat,
    'user_privilege', v_user.user_privilege,
    'status_akun', v_user.status_akun,
    'avatar_url', v_user.avatar_url
  ));
END;
$$;

GRANT EXECUTE ON FUNCTION register_user(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION login_user(TEXT, TEXT) TO anon, authenticated;

-- ============ 5) RLS DEMO + GRANT (publishable key bisa GET/POST) ====
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['users','pets','categories','brands','products','wishlists','product_variants','services','branches','veterinarians','kennels','auto_subscriptions','subscription_details','service_bookings','pet_medical_records','product_reviews','orders','order_details']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS pawcare_demo_open ON %I', t);
    EXECUTE format('CREATE POLICY pawcare_demo_open ON %I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

-- ===== 6) KOLOM TAMBAHAN (untuk tabel yang dibuat dari Tabel.sql) ====
ALTER TABLE service_bookings ADD COLUMN IF NOT EXISTS dokter_id INT REFERENCES veterinarians(id_dokter);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS nama_penerima VARCHAR(100);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS no_hp_penerima VARCHAR(20);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS alamat_pengiriman TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS metode_pembayaran VARCHAR(50);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS ongkir INT DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS diskon INT DEFAULT 0;

-- Selesai. Cek cepat (opsional): password_hash harus berawalan $2a$10$
-- SELECT id_user, email, left(password_hash, 7) FROM users LIMIT 3;

-- ===== 7) FOTO PROFIL: kolom avatar_url + bucket Storage "avatars" ====
-- Untuk database yang sudah jadi: kolom ditambah di sini juga.
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Bucket publik khusus foto profil. Pola standarnya: file diunggah ke
-- bucket ini (path user-<id_user>/avatar.<ext>), URL publiknya lalu
-- disimpan di users.avatar_url oleh aplikasi.
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS pawcare_avatars_read ON storage.objects;
CREATE POLICY pawcare_avatars_read ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'avatars');
DROP POLICY IF EXISTS pawcare_avatars_insert ON storage.objects;
CREATE POLICY pawcare_avatars_insert ON storage.objects
  FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'avatars');
DROP POLICY IF EXISTS pawcare_avatars_update ON storage.objects;
CREATE POLICY pawcare_avatars_update ON storage.objects
  FOR UPDATE TO anon, authenticated USING (bucket_id = 'avatars') WITH CHECK (bucket_id = 'avatars');
DROP POLICY IF EXISTS pawcare_avatars_delete ON storage.objects;
CREATE POLICY pawcare_avatars_delete ON storage.objects
  FOR DELETE TO anon, authenticated USING (bucket_id = 'avatars');

-- ===== 8) GAMBAR PRODUK: bucket Storage "produk" =====================
-- Pola yang sama dengan avatar: file gambar produk diunggah ke bucket
-- publik ini dengan nama file = id produk (mis. 1.jpg untuk produk
-- id_product 1, 2.jpg untuk id 2, dst.). Aplikasi menyusun URL-nya
-- sendiri; produk yang gambarnya belum diunggah tetap menampilkan
-- foto lokal / emoji seperti biasa.
INSERT INTO storage.buckets (id, name, public)
VALUES ('produk', 'produk', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS pawcare_produk_read ON storage.objects;
CREATE POLICY pawcare_produk_read ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'produk');
DROP POLICY IF EXISTS pawcare_produk_insert ON storage.objects;
CREATE POLICY pawcare_produk_insert ON storage.objects
  FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'produk');
DROP POLICY IF EXISTS pawcare_produk_update ON storage.objects;
CREATE POLICY pawcare_produk_update ON storage.objects
  FOR UPDATE TO anon, authenticated USING (bucket_id = 'produk') WITH CHECK (bucket_id = 'produk');
DROP POLICY IF EXISTS pawcare_produk_delete ON storage.objects;
CREATE POLICY pawcare_produk_delete ON storage.objects
  FOR DELETE TO anon, authenticated USING (bucket_id = 'produk');
