import { createClient } from '@supabase/supabase-js';

/* =====================================================================
   KONEKSI SUPABASE — satu-satunya tempat client dibuat.
   URL + publishable key dibaca dari file .env di root proyek:
     VITE_SUPABASE_URL=...
     VITE_SUPABASE_PUBLISHABLE_KEY=...
   Semua modul di src/logic/ memakai client dari file ini untuk
   membaca (select) dan mengunggah (insert / update / delete / rpc /
   storage) data ke database. Kalau .env belum diisi, supabase = null
   dan aplikasi menampilkan keadaan kosong + pesan error — tidak ada
   lagi mode lokal / data dummy.
   ===================================================================== */
const SB_URL = import.meta.env.VITE_SUPABASE_URL;
const SB_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = SB_URL && SB_KEY ? createClient(SB_URL, SB_KEY) : null;
export const DB_NOT_READY_MSG =
  'Database belum tersambung. Isi file .env (VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY), lalu restart npm run dev.';
