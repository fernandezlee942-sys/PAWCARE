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
    shop.jsx; gambar default kategori dari categories.gambar_default)
    dari bucket publik "produk" (bagian 8).
    Aplikasi tidak lagi membawa file gambar lokal. File-file itu
    diunggah sekali dari folder upload-gambar/ (subfolder web/ dan
    produk/). getPublicUrl hanya menyusun alamat, tidak memeriksa
    file ada. */
const gambarWebBundel = import.meta.glob('./web/*', { eager: true, query: '?url', import: 'default' });
export const webImg = (name) => gambarWebBundel[`./web/${name}`] || '';
export const prodImg = (name) => (supabase ? supabase.storage.from('produk').getPublicUrl(name).data.publicUrl : '');

/* Gambar default kategori yang terbundel di dalam aplikasi
    (folder src/kategori). Nama file dari categories.gambar_default
    dicari dulu di bundel ini; kategori bawaan memakai file bundel
    supaya gambarnya ikut terbit bersama aplikasi tanpa unggahan
    Storage. Nama yang tidak ada di bundel (misalnya kategori baru
    buatan admin) dikembalikan kosong, dan mapProduct melanjutkan
    ke alamat bucket "produk" lewat prodImg seperti sebelumnya. */
const gambarKategoriBundel = import.meta.glob('./kategori/*', { eager: true, query: '?url', import: 'default' });
export const katImg = (name) => gambarKategoriBundel[`./kategori/${name}`] || '';

export const DB_NOT_READY_MSG =
  'Database belum tersambung. Isi file .env (VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY), lalu restart npm run dev.';
