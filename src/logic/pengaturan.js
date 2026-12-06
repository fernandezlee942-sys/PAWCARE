import { supabase } from '../supabase.js';

/* PENGATURAN TOKO: angka dan pilihan kebijakan toko (ongkos kirim,
    batas belanja gratis ongkir, daftar jam booking, dan pilihan
    frekuensi langganan) dibaca dari tabel pengaturan di database
    supaya admin bisa mengubahnya lewat SQL tanpa menyentuh kode.
    Nilai bawaan di bawah ini sama persis dengan konstanta lama.
    Bawaan dipakai bila tabelnya belum ada, masih kosong, isinya
    rusak, atau database tidak terjangkau, jadi aplikasi tetap
    bekerja persis seperti sebelumnya dalam keadaan apa pun. */
export const PENGATURAN_BAWAAN = {
  ongkir: 15000,
  gratisOngkirMin: 150000,
  jamBooking: ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
  frekuensiLangganan: [
    { hari: 14, label: 'Setiap 2 minggu' },
    { hari: 30, label: 'Setiap bulan' },
    { hari: 60, label: 'Setiap 2 bulan' },
  ],
};

function angkaValid(teks, bawaan) {
  const n = Number(teks);
  return Number.isFinite(n) && n >= 0 ? n : bawaan;
}

/* Ubah baris tabel pengaturan menjadi objek yang aman dipakai.
    Setiap kunci diperiksa sendiri-sendiri: isi yang rusak jatuh
    ke nilai bawaannya tanpa menggagalkan kunci yang lain. */
export function parsePengaturan(rows) {
  const hasil = {
    ongkir: PENGATURAN_BAWAAN.ongkir,
    gratisOngkirMin: PENGATURAN_BAWAAN.gratisOngkirMin,
    jamBooking: [...PENGATURAN_BAWAAN.jamBooking],
    frekuensiLangganan: PENGATURAN_BAWAAN.frekuensiLangganan.map((f) => ({ ...f })),
  };
  if (!Array.isArray(rows)) return hasil;
  const peta = {};
  for (const r of rows) {
    if (r && typeof r.kunci === 'string') peta[r.kunci] = r.nilai;
  }
  if (peta.ongkir != null) hasil.ongkir = angkaValid(peta.ongkir, hasil.ongkir);
  if (peta.gratis_ongkir_min != null) hasil.gratisOngkirMin = angkaValid(peta.gratis_ongkir_min, hasil.gratisOngkirMin);
  if (typeof peta.jam_booking === 'string') {
    const daftar = peta.jam_booking.split(',').map((s) => s.trim()).filter((s) => /^\d{2}:\d{2}$/.test(s));
    if (daftar.length) hasil.jamBooking = daftar;
  }
  if (typeof peta.frekuensi_langganan === 'string') {
    try {
      const mentah = JSON.parse(peta.frekuensi_langganan);
      const bersih = (Array.isArray(mentah) ? mentah : [])
        .map((f) => ({ hari: Number(f?.hari), label: typeof f?.label === 'string' ? f.label : '' }))
        .filter((f) => Number.isFinite(f.hari) && f.hari > 0 && f.label);
      if (bersih.length) hasil.frekuensiLangganan = bersih;
    } catch {

      /* isi JSON rusak, nilai bawaan tetap dipakai */
    }
  }
  return hasil;
}

/* Baca tabel pengaturan satu kali. Kegagalan dalam bentuk apa pun
    menghasilkan nilai bawaan, bukan error. */
export async function ambilPengaturan() {
  if (!supabase) return parsePengaturan(null);
  try {
    const { data, error } = await supabase.from('pengaturan').select('kunci, nilai');
    if (error || !data) return parsePengaturan(null);
    return parsePengaturan(data);
  } catch {
    return parsePengaturan(null);
  }
}
