# PAWCARE React — versi semua-JSX + Supabase

Tampilan mengikuti versi statis (PemrogramanWebPAWCARE.zip). Logika
aplikasi dipecah per urusan di folder `src/logic/` (dulu menyatu di
satu file store.jsx) — lihat bagian "Struktur logika" di bawah.
Folder `src/js` sudah dihapus.

## Cara jalan
```
npm install
npm run dev
```
Buka http://localhost:5173

## Sambungkan ke Supabase (sekali saja)
1. Pastikan file `.env` di root proyek terisi (lihat `.env.example`):
   `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` dari
   dashboard Supabase (Project Settings > API).
2. Buka Supabase > SQL Editor > New query, paste seluruh isi
   `supabase-setup.sql`, lalu Run. File itu membuat:
   - extension pgcrypto (bcrypt),
   - 18 tabel sesuai Tabel.sql + data dummy 20 baris per tabel,
   - fungsi `register_user()` dan `login_user()` — password di-hash
     bcrypt DI DALAM database dan hasilnya disimpan di kolom
     `users.password_hash` (berawalan `$2a$10$...`),
   - RLS + policy demo terbuka supaya publishable key bisa GET/POST.
3. `npm run dev` seperti biasa. Aplikasi membaca data dari Supabase
   (GET) dan menulis booking, order, ulasan, hewan, wishlist, langganan
   ke Supabase (POST).

Langkah 1–2 itu WAJIB sekarang: data dummy dan mode lokal sudah
dihapus. Tanpa .env / tanpa tabel di Supabase, aplikasi menampilkan
katalog kosong dan login/register menjawab "database belum
tersambung" — semua data memang tinggal di Supabase.

Kenapa hashing-nya di database, bukan di frontend? Library bcrypt versi
Node tidak bisa jalan di browser (dulu persis itu yang bikin white
screen: `i.arch is not a function`). Dengan pgcrypto, bcrypt tetap
dipakai — dikerjakan server database, bukan browser.

## Struktur logika (src/logic/)
- `src/supabase.js` — satu-satunya tempat client Supabase dibuat
  (dari .env). Semua modul logic mengimpor client dari sini.
- `src/logic/auth.jsx` — login, register, logout, sesi, direktori
  user, dan foto profil (useAuth).
- `src/logic/pets.jsx` — data hewan / tabel pets (usePets).
  Tampilannya: `src/components/Pets.jsx` (dipakai halaman Akun).
- `src/logic/shop.jsx` — katalog produk, troli, wishlist, checkout /
  orders, ulasan produk, langganan, + CRUD produk/kategori/brand
  untuk admin (useShop).
- `src/logic/booking.jsx` — layanan, cabang, dokter, kennel, booking,
  rekam medis, ulasan klinik, + CRUD data master klinik untuk admin
  (useBooking).
- `src/logic/toast.jsx` — toast notifikasi (useToast).
- `src/logic/utils.js` — helper murni: format Rupiah/tanggal,
  konstanta, dan mapper baris database -> bentuk komponen.
Komponen di `src/components/` hanya mengurus tampilan dan memanggil
hook dari modul logic di atas. Isi troli tetap disimpan di
localStorage (Tabel.sql tidak punya tabel cart) — itu data browser,
bukan data dummy.

## Akun demo (dari data dummy Tabel.sql, password semua: password123)
Di database, password itu tersimpan sebagai hash bcrypt — bukan teks
asli. Login memverifikasi dengan cara meng-hash ulang password yang
diketik memakai salt dari hash tersimpan, lalu membandingkan.
- andi@gmail.com — admin (bisa buka /admin)
- budi@gmail.com — customer (punya hewan Luna, booking BKG002)
- deni@gmail.com — staff_groomer
- joko@gmail.com — nonaktif (login ditolak, sesuai status_akun)

## Form mengikuti Tabel.sql
- Register -> users: nama_lengkap, email, password_hash (hasil bcrypt),
  no_hp, alamat, user_privilege (enum admin / customer / staff_groomer
  — bukan "user")
- Tambah hewan (halaman Akun) -> pets: nama_hewan, jenis_hewan
  (Kucing/Anjing/Kelinci/Burung), ras, jenis_kelamin, tanggal_lahir,
  berat_kg, alergi, catatan_khusus
- Booking Layanan & Vet -> service_bookings: user_id, pet_id, service_id,
  branch_id, kennel_id (pet hotel), dokter_id (kolom tambahan untuk
  pilihan dokter), booking_time (TIMESTAMP: tanggal + jam booking),
  check_in_time, check_out_time, total_biaya,
  status_booking = menunggu_konfirmasi.
  Booking memilih HEWAN (bukan mengetik nama pemilik) karena tabelnya
  memang begitu — hewan bisa ditambah langsung di form.
- Checkout Troli -> orders (status menunggu_pembayaran; kolom tambahan
  nama_penerima, no_hp_penerima, alamat_pengiriman, metode_pembayaran,
  ongkir, diskon menampung isi form checkout) + order_details
  (variant_id, jumlah, harga_satuan, subtotal); stok product_variants
  berkurang. Bayar -> diproses, Batalkan -> dibatalkan + stok kembali.
  Checkout wajib login (orders.user_id adalah FK NOT NULL).
  Kolom-kolom tambahan itu dibuat supabase-setup.sql (bagian 6 berisi
  ALTER TABLE untuk proyek yang sudah menjalankan versi sebelumnya).
- Ulasan di halaman produk -> product_reviews (product_id, user_id,
  rating, komentar).
- Langganan produk -> auto_subscriptions + subscription_details
  (tersimpan ke database bila login dan punya hewan; pet_id wajib FK).

## Panel admin (/admin)
Login sebagai admin (andi@gmail.com) membuka:
- Ringkasan + tabel semua booking & pesanan.
- **Kelola data master**: form tambah + daftar + hapus untuk dokter
  (veterinarians), layanan (services), cabang (branches), kennel
  (kennels), produk + varian (products + product_variants), kategori
  (categories), dan brand (brands). Data yang ditambah langsung muncul
  sebagai pilihan di form booking Vet/Layanan dan di katalog toko.
  Semuanya tersimpan di database Supabase.
- Kursor bear berlaku di panel ini juga (aturan global HomeStyle.css).

## Halaman baru
- /item/:id — detail produk + ulasan produk
- /admin — panel admin (lihat di atas). Belum login diarahkan
  ke /account; login tapi bukan admin -> halaman 403.
- /403 — akses ditolak; URL apa pun yang tidak dikenal -> 404.

## Foto profil (Supabase Storage)
Pola standarnya: file gambar diunggah ke bucket Storage bernama
`avatars` dengan path `user-<id_user>/avatar.<ext>` (upsert — foto
baru menimpa yang lama), URL publiknya diambil dengan
`getPublicUrl()`, lalu URL itu disimpan di kolom `users.avatar_url`.
Halaman Akun menampilkan foto itu; user tanpa foto tampil inisial
namanya. Bucket + policy + kolomnya dibuat oleh supabase-setup.sql
bagian 7 — jalankan ulang file itu sekali bila database-mu dibuat
sebelum bagian 7 ada. Kode uploadnya: `uploadAvatar()` di
`src/logic/auth.jsx`. Gambar PRODUK memakai pola yang sama: bucket publik `produk`,
file dinamai id produk (`1.jpg` untuk id_product 1, dst. — dibuat
supabase-setup.sql bagian 8). Aplikasi menyusun URL Storage sendiri
dan menampilkannya lebih dulu; produk yang gambarnya belum diunggah
ke Storage otomatis jatuh ke foto lokal per kategori
(public/produk), lalu emoji. Jadi upload gambarnya bisa menyusul
pelan-pelan lewat dashboard Supabase (Storage > produk) tanpa
mengubah kode atau database.

## Catatan
- Katalog produk dibaca dari tabel products +
  product_variants (produk database Tabel.sql); foto produk dipetakan
  per kategori, sisanya memakai emoji cadangan. Layanan, cabang, dokter,
  kennel, user, hewan, booking, rekam medis, order, dan ulasan produk
  semuanya dari database.
- Ulasan layanan/dokter (tab Ulasan di Vet + ulasan terbaru di Home)
  tetap lokal: Tabel.sql tidak punya tabel untuk ulasan layanan/dokter
  (yang ada hanya product_reviews).
- File backend lama (index.js, db.js, Server/) tidak diubah dan tidak
  dipakai frontend.
