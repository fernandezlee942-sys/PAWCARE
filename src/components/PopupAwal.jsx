import { useState } from 'react';

/* Popup persetujuan di awal kunjungan. Popup ini menutupi seluruh
    halaman setiap kali situs dimuat dan hanya bisa ditutup dengan
    tombol persetujuan di kartunya. Tidak ada tombol tutup lain,
    tidak ada klik di luar kartu, dan tidak ada ingatan kunjungan,
    jadi popup ini selalu muncul lagi pada muatan berikutnya.

    Popup ini sengaja dibuat sebagai satu komponen terpisah supaya
    gampang dicabut. Cara mencabutnya: hapus baris pemanggilan
    komponen ini dan baris impornya di App.jsx, lalu hapus berkas
    ini. Selesai, tidak ada sisa apa pun di tempat lain. */
function PopupAwal() {
  const [tampil, setTampil] = useState(true);

  if (!tampil) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 1200, backgroundColor: 'rgba(24, 14, 8, 0.6)' }}>
      <div className="card w-full max-w-md p-6 sm:p-8 text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-bold">Sebelum Kamu Masuk</h2>
        <p className="mt-3 text-muted">
          Website ini dibuat dengan sepenuh hati oleh developernya. Untuk masuk, tekan tombol persetujuan di bawah ini.
        </p>
        <button type="button" onClick={() => setTampil(false)}
          className="mt-6 px-6 py-3 rounded-full font-bold bg-brand text-on-brand">
          Saya setuju menyerahkan nyawa saya kepada developer
        </button>
      </div>
    </div>
  );
}

export default PopupAwal;
