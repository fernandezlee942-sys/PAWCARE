import './css/HomeStyle.css'
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import LoadingCat from './LoadingCat.jsx'
import Forbidden from './403.jsx'
import { useBooking } from '../logic/booking.jsx'
import { usePets } from '../logic/pets.jsx'
import { useAuth } from '../logic/auth.jsx'
import { useToast } from '../logic/toast.jsx'
import { tanggalLokal } from '../logic/utils.js'

/* Panel vet: halaman terbatas peran untuk akun dokter:
  belum login -> diarahkan ke /account; login tapi bukan vet atau
  admin -> 403. Isinya antrean booking klinik, yaitu semua booking
  yang tipe layanannya bukan Grooming dan bukan Pet Hotel, dengan
  langkah status menunggu_konfirmasi -> diterima -> selesai.
  Akun vet hanya melihat booking klinik milik dokternya sendiri.
  Kecocokan akun ke data dokter ditentukan dari nama lengkap akun
  yang sama dengan nama_dokter pada tabel veterinarians, karena
  booking dan rekam medis memang menunjuk ke tabel itu. Admin
  melihat semua booking klinik. Bila nama akun vet belum cocok
  dengan dokter mana pun, halaman ini menampilkan penjelasan bahwa
  akunnya belum terhubung ke data dokter. Booking grooming
  ditangani dari Panel Staff dan booking pet hotel juga ditangani
  dari Panel Staff. */

const FILTER_VET = [
  ['semua', 'Semua'],
  ['hari-ini', 'Hari Ini'],
];

/* Langkah status booking klinik: [label tombol, status tujuan].
  Booking klinik melompati sedang_digrooming karena status itu
  khusus grooming, jadi sesudah diterima langsung selesai. */
const LANGKAH_KLINIK = {
  menunggu_konfirmasi: ['Terima Booking', 'diterima'],
  diterima: ['Tandai Selesai', 'selesai'],
};

/* Nama disamakan dengan huruf kecil semua dan tanpa spasi di ujung,
  supaya perbedaan kecil pada penulisan nama tidak memutuskan
  kecocokan akun ke data dokter. */
function namaSama(a, b) {
  return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
}

/* halaman panel vet */
function PanelVet() {
  const booking = useBooking();
  const pets = usePets();
  const auth = useAuth();
  const toast = useToast();
  const [filter, setFilter] = useState('semua');

  if (!auth.user) return <Navigate to="/account" replace />;
  if (auth.user.user_privilege !== 'vet' && auth.user.user_privilege !== 'admin') return <Forbidden />;

  const saya = auth.user;
  const tipe = (b) => booking.serviceById(b.service_id)?.tipe_layanan;
  const hariIni = tanggalLokal();

  /* Data dokter milik akun yang sedang masuk. Admin tidak dibatasi
    ke satu dokter, jadi untuk admin nilainya selalu null dan
    antreannya berisi semua booking klinik. */
  const dokterSaya = saya.user_privilege === 'vet'
    ? booking.VETS.find((v) => namaSama(v.nama_dokter, saya.nama_lengkap)) || null
    : null;
  const belumTerhubung = saya.user_privilege === 'vet' && !dokterSaya;

  /* Antrean klinik hanya berisi booking yang masih punya langkah
    berikutnya pada peta langkahnya, jadi booking yang sudah
    selesai tidak tampil lagi di antrean ini. */
  const antrean = booking.bookings
    .filter((b) => { const t = tipe(b); return t && t !== 'Grooming' && t !== 'Pet Hotel' && LANGKAH_KLINIK[b.status_booking]; })
    .filter((b) => !dokterSaya || Number(b.dokter_id) === Number(dokterSaya.id_dokter))
    .sort((a, b) => String(a.booking_time).localeCompare(String(b.booking_time)));
  const tampil = antrean.filter((b) => {
    if (filter === 'hari-ini') return String(b.booking_time).slice(0, 10) === hariIni;
    return true;
  });

  async function maju(b) {
    const langkah = LANGKAH_KLINIK[b.status_booking];
    if (!langkah) return;
    if (await booking.setBookingStatus(b.id_booking, langkah[1])) {
      toast(`Status booking ${b.booking_code} berhasil diubah menjadi ${langkah[1]}.`);
    }
  }

  /* Kartu booking klinik. Kartu ini tanpa klaim tugas, jadi tombol
    langkah berikutnya tampil untuk dokter pemilik booking itu dan
    untuk admin. */
  function kartuKlinik(b) {
    const pet = pets.petById(b.pet_id);
    const pemilik = auth.userById(b.user_id);
    const svc = booking.serviceById(b.service_id);
    const cabang = booking.branchById(b.branch_id);
    const dokter = b.dokter_id ? booking.vetById(b.dokter_id) : null;
    const langkah = LANGKAH_KLINIK[b.status_booking];
    return (
      <div key={b.id_booking} className="card p-5">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <p className="font-display text-lg font-bold">{b.booking_code}</p>
          <span className="tag">{b.status_booking}</span>
        </div>
        <p className="mt-2 font-semibold">{pet?.nama_hewan || 'Hewan'} <span className="text-muted font-normal">({pet?.jenis_hewan || '-'})</span></p>
        <div className="mt-1 text-sm text-muted">
          <p>{String(b.booking_time).slice(0, 10)} · {String(b.booking_time).slice(11, 16)} · {svc?.nama_layanan || b.service_id}</p>
          <p>Cabang: {cabang?.nama_cabang || b.branch_id}</p>
          {dokter ? <p>Dokter: {dokter.nama_dokter}</p> : null}
          <p>Pemilik: {pemilik?.nama_lengkap || b.user_id}{pemilik?.no_hp ? ' · ' + pemilik.no_hp : ''}</p>
        </div>
        {langkah ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="px-4 py-2 rounded-full font-bold text-sm bg-brand text-on-brand" onClick={() => maju(b)}>{langkah[0]}</button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="bg-page text-ink font-body ContentWrapper">
      <LoadingCat show={!booking.bookingReady || !pets.petsReady} />
      <BannerTop />
      <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 pb-16">
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Panel Vet</h1>
        <p className="mt-1 text-muted">Halo, {saya.nama_lengkap}. Antrean booking klinik PawCare.</p>
        <p className="mt-1 text-sm">
          <span className="tag">{auth.dbOk ? 'Tersambung ke Supabase. Data tersimpan di database.' : 'Database belum tersambung. Periksa file .env, lalu restart npm run dev.'}</span>
        </p>

        {belumTerhubung ? (
          <div className="card p-5 mt-10">
            <p className="font-semibold">Akunmu belum terhubung ke data dokter.</p>
            <p className="mt-1 text-muted">Nama akunmu belum sama dengan nama dokter mana pun pada data PawCare. Silakan hubungi admin supaya namamu disamakan dengan data dokter.</p>
          </div>
        ) : (
          <>
            <h2 className="font-display text-2xl font-bold mt-10">Antrean Klinik</h2>
            <p className="mt-1 text-muted">{dokterSaya
              ? 'Booking konsultasi dan vaksinasi milikmu yang masih menunggu konfirmasi atau sudah diterima.'
              : 'Booking konsultasi dan vaksinasi semua dokter yang masih menunggu konfirmasi atau sudah diterima.'}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {FILTER_VET.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setFilter(id)}
                  className={filter === id
                    ? 'px-4 py-2 rounded-full font-bold text-sm bg-brand text-on-brand'
                    : 'btn-ghost px-4 py-2 rounded-full font-bold text-sm'}>{label}</button>
              ))}
            </div>
            {tampil.length > 0 ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {tampil.map(kartuKlinik)}
              </div>
            ) : (
              <div className="card p-5 mt-4">
                <p className="text-muted">Belum ada booking klinik pada tampilan ini.</p>
              </div>
            )}
          </>
        )}
      </main>
      <BannerBottom />
    </div>
  )
}
export default PanelVet
