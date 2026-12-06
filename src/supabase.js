import { createClient } from '@supabase/supabase-js';

/* KONEKSI SUPABASE: satu-satunya tempat client dibuat.
    URL + publishable key dibaca dari file .env di root proyek:
      VITE_SUPABASE_URL=...
      VITE_SUPABASE_PUBLISHABLE_KEY=...
    Semua modul di src/logic/ memakai client dari file ini untuk
    membaca (select) dan mengunggah (insert / update / delete / rpc /
    storage) data ke database. Kalau .env belum diisi, supabase = null
    dan aplikasi menampilkan keadaan kosong + pesan error. Tidak ada
    lagi mode lokal / data dummy. */
const SB_URL = import.meta.env.VITE_SUPABASE_URL;
const SB_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = SB_URL && SB_KEY ? createClient(SB_URL, SB_KEY) : null;

/* URL gambar dari Supabase Storage. Bucket dipisah menurut jenisnya:
    webImg: gambar SITUS/UI saja (logo, ikon banner, kursor, foto
    beranda, galeri, favicon) dari bucket publik "web" (dibuat
    supabase-setup.sql bagian 9).
    prodImg: gambar PRODUK (foto per produk <id>.jpg disusun di
    shop.jsx) dari bucket publik "produk" (bagian 7).
    katImg: gambar DEFAULT KATEGORI (nama file dari
    categories.gambar_default) dari bucket publik "placeholder"
    (bagian 8); alamat bucket "produk" untuk nama file yang sama
    tetap disusun prodImg sebagai sumber cadangan berikutnya.
    Aplikasi tidak lagi membawa file gambar lokal. File-file itu
    diunggah sekali dari folder upload-gambar/ (subfolder web/ dan
    produk/). getPublicUrl hanya menyusun alamat, tidak memeriksa
    file ada. */
const gambarWebBundel = import.meta.glob('./web/*', { eager: true, query: '?url', import: 'default' });
export const webImg = (name) => gambarWebBundel[`./web/${name}`] || '';
export const prodImg = (name) => (supabase ? supabase.storage.from('produk').getPublicUrl(name).data.publicUrl : '');

/* Gambar default kategori dari bucket publik "placeholder"
    (dibuat file SQL 01-buat-tabel.sql bagian 8). Nama file dari
    categories.gambar_default disusun menjadi alamat publik di
    bucket ini lewat katImg. File gambar kategori bawaan diunggah
    sekali dari paket upload-bucket-placeholder.zip, dan gambar
    kategori baru buatan admin diunggah ke bucket yang sama oleh
    addCategory di shop.jsx. Kategori lama yang file
    gambarnya tinggal di bucket "produk" tetap dilayani dari
    sana: mapProduct menaruh alamat prodImg untuk nama file yang
    sama sesudah alamat ini sebagai sumber cadangan berikutnya.
    getPublicUrl hanya menyusun alamat, tidak memeriksa file ada. */
export const katImg = (name) => (supabase ? supabase.storage.from('placeholder').getPublicUrl(name).data.publicUrl : '');

export const DB_NOT_READY_MSG =
  'Database belum tersambung. Isi file .env (VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY), lalu restart npm run dev.';
