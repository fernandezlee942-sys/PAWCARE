import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, DB_NOT_READY_MSG } from '../supabase.js';
import { load, save } from './utils.js';

/* AUTH: login, register, logout, sesi, direktori user, foto profil.
    Register/login TIDAK menyentuh tabel users secara langsung:
    mereka memanggil fungsi register_user() / login_user() di database
    (supabase.rpc) yang meng-hash & memverifikasi password dengan
    bcrypt (pgcrypto). Password mentah tidak pernah disimpan di
    browser dan hash tidak pernah diunduh ke browser.
    Foto profil memakai pola umum Supabase Storage: file diunggah ke
    bucket "avatars", URL publiknya disimpan di users.avatar_url. */
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const SESSION_KEY = 'pawcare_session';
const USER_COLS = 'id_user, nama_lengkap, email, no_hp, alamat, user_privilege, status_akun, created_at, last_login, avatar_url, dokter_id';

export function AuthProvider({ children }) {

  /* semua user (tanpa password_hash) */
  const [directory, setDirectory] = useState([]);
  const [session, setSession] = useState(() => load(SESSION_KEY, null));

  /* true begitu query pertama ke Supabase berhasil */
  const [dbOk, setDbOk] = useState(false);

  /* true begitu muatan direktori selesai, apa pun hasilnya */
  const [authReady, setAuthReady] = useState(!supabase);

  useEffect(() => { save(SESSION_KEY, session); }, [session]);

  /* direktori user untuk lookup nama (ulasan, panel admin, dst.) */
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.from('users').select(USER_COLS).order('id_user')
      .then(
        ({ data, error }) => {
          if (!alive) return;
          if (!error && data) {
            setDirectory(data);
            setDbOk(true);
          }

          /* Penanda selesai menyala juga saat query gagal supaya
              layar tunggu halaman yang menunggu direktori berhenti. */
          setAuthReady(true);
        },
        () => { if (alive) setAuthReady(true); },
      );
    return () => { alive = false; };
  }, []);

  const userById = (id) => directory.find((u) => u.id_user === Number(id) || u.id_user === id);
  const user = session ? userById(session.id_user) || session : null;

  async function login(email, password) {
    if (!supabase) return { ok: false, msg: DB_NOT_READY_MSG };
    const { data, error } = await supabase.rpc('login_user', { p_email: String(email).trim(), p_password: password });
    if (error) return { ok: false, msg: 'Gagal menghubungi database. Silakan coba lagi sebentar.' };
    if (!data?.ok) return { ok: false, msg: data?.msg || 'Login gagal.' };
    const s = {
      id_user: data.user.id_user, nama_lengkap: data.user.nama_lengkap, email: data.user.email,
      user_privilege: data.user.user_privilege, avatar_url: data.user.avatar_url || null,
      dokter_id: data.user.dokter_id ?? null,
    };
    setSession(s);
    setDirectory((prev) => prev.some((u) => u.id_user === s.id_user)
      ? prev.map((u) => (u.id_user === s.id_user ? { ...u, ...data.user } : u))
      : [...prev, data.user]);
    return { ok: true, user: s };
  }

  async function register(data) {
    if (!supabase) return { ok: false, msg: DB_NOT_READY_MSG };
    const { data: res, error } = await supabase.rpc('register_user', {
      p_nama: data.nama_lengkap.trim(), p_email: data.email.trim(), p_password: data.password,
      p_no_hp: data.no_hp || '', p_alamat: data.alamat || '', p_privilege: 'customer',
    });
    if (error) return { ok: false, msg: 'Gagal menghubungi database. Silakan coba lagi sebentar.' };
    if (!res?.ok) return { ok: false, msg: res?.msg || 'Registrasi gagal.' };
    setDirectory((prev) => [...prev, res.user]);
    return { ok: true, user: res.user };
  }

  function logout() { setSession(null); }

  /* foto profil lewat Supabase Storage
      Pola standarnya: (1) upload file ke bucket dengan path per user,
      (2) ambil URL publiknya, (3) simpan URL itu di baris user.
      Path dibuat tetap (user-<id>/avatar.<ext>) + upsert, jadi foto
      baru menimpa foto lama; query ?v=... memaksa browser memuat
      ulang gambar yang baru diganti. */
  async function uploadAvatar(file) {
    if (!supabase) return { ok: false, msg: DB_NOT_READY_MSG };
    if (!user) return { ok: false, msg: 'Kamu belum masuk. Silakan masuk dulu untuk mengganti foto profil.' };
    if (!file || !file.type?.startsWith('image/')) return { ok: false, msg: 'Pilih file gambar terlebih dahulu.' };
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `user-${user.id_user}/avatar.${ext}`;
    const { error: upErr } = await supabase.storage.from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type });
    if (upErr) return { ok: false, msg: 'Foto gagal diunggah ke Storage. Silakan coba lagi.' };
    const { data: pub } = supabase.storage.from('avatars').getPublicUrl(path);
    const url = pub.publicUrl + '?v=' + Date.now();
    const { error: updErr } = await supabase.from('users').update({ avatar_url: url }).eq('id_user', user.id_user);
    if (updErr) return { ok: false, msg: 'Foto berhasil diunggah, tetapi gagal disimpan ke profil. Silakan coba lagi.' };

    /* Profil sudah menunjuk ke foto baru, jadi file avatar lama di
        folder user yang sama sekarang aman dibersihkan. File dengan
        ekstensi lain tidak tertimpa oleh upsert dan akan tertinggal
        sebagai file yatim bila dibiarkan. Kegagalan pembersihan
        tidak menggagalkan penggantian foto. */
    try {
      const folder = `user-${user.id_user}`;
      const { data: files } = await supabase.storage.from('avatars').list(folder);
      const stale = (files || []).map((f) => `${folder}/${f.name}`).filter((p) => p !== path);
      if (stale.length) await supabase.storage.from('avatars').remove(stale);
    } catch {

      /* pembersihan bersifat tambahan, kegagalannya diabaikan */
    }
    setDirectory((prev) => prev.map((u) => (u.id_user === user.id_user ? { ...u, avatar_url: url } : u)));
    setSession((prev) => (prev ? { ...prev, avatar_url: url } : prev));
    return { ok: true, url };
  }

  const value = {
    user, users: directory, userById, dbOk, authReady,
    login, register, logout, uploadAvatar,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
