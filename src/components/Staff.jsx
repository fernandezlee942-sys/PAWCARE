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
import { tanggalLokal, labelStatus } from '../logic/utils.js'

/* Panel staff: halaman terbatas peran:
  belum login -> diarahkan ke /account; login tapi bukan staff_groomer
  atau admin -> 403. Isinya antrean booking grooming dengan klaim
  tugas (staff_groomer_id) dan langkah status penuh mengikuti enum
  status_booking yang sudah ada (menunggu_konfirmasi -> diterima ->
  sedang_digrooming -> selesai), antrean booking pet hotel yang bisa
  dikonfirmasi, di-check-in, lalu diselesaikan oleh semua staff dan
  admin tanpa klaim tugas (menunggu_konfirmasi -> diterima ->
  menginap lewat check-in -> selesai saat check-out), plus pantauan
  Pet Hotel tanpa aksi. Antrean pet hotel punya saringan Semua dan
  Hari Ini, mengikuti pola saringan antrean grooming. Booking klinik
  tidak lagi ditangani di halaman ini; booking klinik ditangani
  dokter dari Panel Vet. Data master, harga, produk, dan rekam
  medis tetap khusus admin. */

const FILTERS = [
  ['antrean', 'Semua Antrean'],
  ['hari-ini', 'Hari Ini'],
  ['saya', 'Tugas Saya'],
  ['kosong', 'Belum Ada Staff'],
];

/* Saringan antrean pet hotel. Isinya Semua dan Hari Ini, dua
  saringan yang tidak bergantung pada kepemilikan tugas, sama
  seperti dua pilihan pertama saringan antrean grooming. */
const FILTER_HOTEL = [
  ['semua', 'Semua'],
  ['hari-ini', 'Hari Ini'],
];

/* Langkah status berikutnya: [label tombol, status tujuan] */
const LANGKAH = {
  menunggu_konfirmasi: ['Terima Booking', 'diterima'],
  diterima: ['Mulai Kerjakan', 'sedang_digrooming'],
  sedang_digrooming: ['Tandai Selesai', 'selesai'],
};

/* Langkah status booking pet hotel: [label tombol, status tujuan].
  Booking pet hotel melompati sedang_digrooming karena status itu
  khusus grooming. Sesudah diterima, booking masuk ke status
  menginap lewat tombol Check-in saat hewannya tiba, lalu ditandai
  selesai saat check-out. Jalan keluar dari status menginap tetap
  ada, karena hewan yang sedang menginap harus bisa ditandai
  selesai dan sebelumnya tidak ada tombol untuk itu di mana pun. */
const LANGKAH_HOTEL = {
  menunggu_konfirmasi: ['Terima Booking', 'diterima'],
  diterima: ['Check-in', 'menginap'],
  menginap: ['Tandai Selesai', 'selesai'],
};

/* halaman staff */
function Staff() {
  const booking = useBooking();
  const pets = usePets();
  const auth = useAuth();
  const toast = useToast();
  const [filter, setFilter] = useState('antrean');
  const [filterHotel, setFilterHotel] = useState('semua');

  if (!auth.user) return <Navigate to="/account" replace />;
  if (auth.user.user_privilege !== 'staff_groomer' && auth.user.user_privilege !== 'admin') return <Forbidden />;

  const saya = auth.user;
  const tipe = (b) => booking.serviceById(b.service_id)?.tipe_layanan;
  const hariIni = tanggalLokal();

  const antrean = booking.bookings
    .filter((b) => tipe(b) === 'Grooming')
    .sort((a, b) => String(a.booking_time).localeCompare(String(b.booking_time)));
  const tampil = antrean.filter((b) => {
    if (filter === 'hari-ini') return String(b.booking_time).slice(0, 10) === hariIni;
    if (filter === 'saya') return b.staff_groomer_id === saya.id_user;
    if (filter === 'kosong') return !b.staff_groomer_id && b.status_booking !== 'selesai';
    return b.status_booking !== 'selesai';
  });
  const inap = booking.bookings
    .filter((b) => tipe(b) === 'Pet Hotel' && b.status_booking !== 'selesai')
    .sort((a, b) => String(a.check_in_time || a.booking_time).localeCompare(String(b.check_in_time || b.booking_time)));

  /* Antrean pet hotel hanya berisi booking yang masih punya langkah
    berikutnya pada peta langkahnya, jadi booking yang sudah selesai
    tidak tampil lagi di antrean ini. */
  const antreanHotel = booking.bookings
    .filter((b) => tipe(b) === 'Pet Hotel' && LANGKAH_HOTEL[b.status_booking])
    .sort((a, b) => String(a.booking_time).localeCompare(String(b.booking_time)));

  /* Saringan antrean pet hotel mengikuti pola saringan antrean
    grooming. Hari Ini membandingkan tanggal booking dengan tanggal
    hari ini, sama seperti saringan antrean grooming. */
  const tampilHotel = antreanHotel.filter((b) => {
    if (filterHotel === 'hari-ini') return String(b.booking_time).slice(0, 10) === hariIni;
    return true;
  });

  async function ambil(b) {
    if (await booking.claimBooking(b.id_booking, saya.id_user)) {
      toast(`Tugas ${b.booking_code} sekarang ditangani oleh ${saya.nama_lengkap}.`);
    }
  }
  async function maju(b) {
    const langkah = LANGKAH[b.status_booking];
    if (!langkah) return;
    if (await booking.setBookingStatus(b.id_booking, langkah[1])) {
      toast(`Status booking ${b.booking_code} berhasil diubah menjadi ${labelStatus(langkah[1])}.`);
    }
  }
  /* Langkah berikutnya untuk booking pet hotel. */
  function langkahHotel(b) {
    return LANGKAH_HOTEL[b.status_booking];
  }
  async function majuHotel(b) {
    const langkah = langkahHotel(b);
    if (!langkah) return;
    if (await booking.setBookingStatus(b.id_booking, langkah[1])) {
      toast(`Status booking ${b.booking_code} berhasil diubah menjadi ${labelStatus(langkah[1])}.`);
    }
  }

  function kartuBooking(b) {
    const pet = pets.petById(b.pet_id);
    const pemilik = auth.userById(b.user_id);
    const staff = b.staff_groomer_id ? auth.userById(b.staff_groomer_id) : null;
    const svc = booking.serviceById(b.service_id);
    const cabang = booking.branchById(b.branch_id);
    const bolehAksi = saya.user_privilege === 'admin' || b.staff_groomer_id === saya.id_user;
    const langkah = LANGKAH[b.status_booking];
    return (
      <div key={b.id_booking} className="card p-5">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <p className="font-display text-lg font-bold">{b.booking_code}</p>
          <span className="tag">{labelStatus(b.status_booking)}</span>
        </div>
        <p className="mt-2 font-semibold">{pet?.nama_hewan || 'Hewan'} <span className="text-muted font-normal">({pet?.jenis_hewan || '-'})</span></p>
        <div className="mt-1 text-sm text-muted">
          <p>{String(b.booking_time).slice(0, 10)} · {String(b.booking_time).slice(11, 16)} · {svc?.nama_layanan || b.service_id}</p>
          <p>Cabang: {cabang?.nama_cabang || b.branch_id}</p>
          <p>Pemilik: {pemilik?.nama_lengkap || b.user_id}{pemilik?.no_hp ? ' · ' + pemilik.no_hp : ''}</p>
          <p>Staff: {staff ? staff.nama_lengkap : 'Belum ada'}</p>
        </div>
        {(!b.staff_groomer_id && b.status_booking !== 'selesai') || (bolehAksi && langkah) ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {!b.staff_groomer_id && b.status_booking !== 'selesai' && (
              <button type="button" className="btn-ghost px-4 py-2 rounded-full font-bold text-sm" onClick={() => ambil(b)}>Ambil Tugas</button>
            )}
            {bolehAksi && langkah && (
              <button type="button" className="px-4 py-2 rounded-full font-bold text-sm bg-brand text-on-brand" onClick={() => maju(b)}>{langkah[0]}</button>
            )}
          </div>
        ) : null}
      </div>
    );
  }

  /* Kartu booking pet hotel. Kartu ini tanpa klaim tugas, jadi
    tombol langkah berikutnya tampil untuk semua staff dan admin
    yang membuka halaman ini. */
  function kartuHotel(b) {
    const pet = pets.petById(b.pet_id);
    const pemilik = auth.userById(b.user_id);
    const svc = booking.serviceById(b.service_id);
    const cabang = booking.branchById(b.branch_id);
    const dokter = b.dokter_id ? booking.vetById(b.dokter_id) : null;
    const kandang = b.kennel_id ? booking.kennelById(b.kennel_id) : null;
    const langkah = langkahHotel(b);
    return (
      <div key={b.id_booking} className="card p-5">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <p className="font-display text-lg font-bold">{b.booking_code}</p>
          <span className="tag">{labelStatus(b.status_booking)}</span>
        </div>
        <p className="mt-2 font-semibold">{pet?.nama_hewan || 'Hewan'} <span className="text-muted font-normal">({pet?.jenis_hewan || '-'})</span></p>
        <div className="mt-1 text-sm text-muted">
          <p>{String(b.booking_time).slice(0, 10)} · {String(b.booking_time).slice(11, 16)} · {svc?.nama_layanan || b.service_id}</p>
          <p>Cabang: {cabang?.nama_cabang || b.branch_id}</p>
          {dokter ? <p>Dokter: {dokter.nama_dokter}</p> : null}
          {kandang ? <p>Kennel: {kandang.nama_kandang}</p> : null}
          {b.check_in_time || b.check_out_time ? <p>Check-in: {b.check_in_time || '-'} → Check-out: {b.check_out_time || '-'}</p> : null}
          <p>Pemilik: {pemilik?.nama_lengkap || b.user_id}{pemilik?.no_hp ? ' · ' + pemilik.no_hp : ''}</p>
        </div>
        {langkah ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="px-4 py-2 rounded-full font-bold text-sm bg-brand text-on-brand" onClick={() => majuHotel(b)}>{langkah[0]}</button>
          </div>
        ) : null}
      </div>
    );
  }

  function kartuInap(b) {
    const pet = pets.petById(b.pet_id);
    const pemilik = auth.userById(b.user_id);
    const kandang = b.kennel_id ? booking.kennelById(b.kennel_id) : null;
    const cabang = booking.branchById(b.branch_id);
    return (
      <div key={b.id_booking} className="card p-5">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <p className="font-display text-lg font-bold">{kandang?.nama_kandang || 'Kennel'} <span className="text-muted font-normal text-sm">· {cabang?.nama_cabang || b.branch_id}</span></p>
          <span className="tag">{labelStatus(b.status_booking)}</span>
        </div>
        <p className="mt-2 font-semibold">{pet?.nama_hewan || 'Hewan'} <span className="text-muted font-normal">({pet?.jenis_hewan || '-'})</span></p>
        <div className="mt-1 text-sm text-muted">
          <p>Check-in: {b.check_in_time || '-'} → Check-out: {b.check_out_time || '-'}</p>
          <p>Pemilik: {pemilik?.nama_lengkap || b.user_id}{pemilik?.no_hp ? ' · ' + pemilik.no_hp : ''}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-page text-ink font-body ContentWrapper">
      <LoadingCat show={!booking.bookingReady || !pets.petsReady} />
      <BannerTop />
      <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 pb-16">
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Panel Staff</h1>
        <p className="mt-1 text-muted">Halo, {saya.nama_lengkap}. Antrean grooming dan pet hotel PawCare.</p>
        <p className="mt-1 text-sm">
          <span className="tag">{auth.dbOk ? 'Tersambung ke Supabase. Data tersimpan di database.' : 'Database belum tersambung. Periksa file .env, lalu restart npm run dev.'}</span>
        </p>

        <h2 className="font-display text-2xl font-bold mt-10">Antrean Grooming</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setFilter(id)}
              className={filter === id
                ? 'px-4 py-2 rounded-full font-bold text-sm bg-brand text-on-brand'
                : 'btn-ghost px-4 py-2 rounded-full font-bold text-sm'}>{label}</button>
          ))}
        </div>
        {tampil.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {tampil.map(kartuBooking)}
          </div>
        ) : (
          <div className="card p-5 mt-4">
            <p className="text-muted">Belum ada booking grooming pada tampilan ini.</p>
          </div>
        )}

        <h2 className="font-display text-2xl font-bold mt-12">Antrean Pet Hotel</h2>
        <p className="mt-1 text-muted">Booking pet hotel yang masih menunggu konfirmasi, sudah diterima, atau sedang menginap. Booking ini bisa dikonfirmasi, di-check-in, dan diselesaikan oleh semua staff dan admin.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTER_HOTEL.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setFilterHotel(id)}
              className={filterHotel === id
                ? 'px-4 py-2 rounded-full font-bold text-sm bg-brand text-on-brand'
                : 'btn-ghost px-4 py-2 rounded-full font-bold text-sm'}>{label}</button>
          ))}
        </div>
        {tampilHotel.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {tampilHotel.map(kartuHotel)}
          </div>
        ) : (
          <div className="card p-5 mt-4">
            <p className="text-muted">Belum ada booking pet hotel pada tampilan ini.</p>
          </div>
        )}

        <h2 className="font-display text-2xl font-bold mt-12">Pet Hotel</h2>
        <p className="mt-1 text-muted">Hewan yang sedang atau akan menginap. Bagian ini hanya untuk dipantau dan tidak ada aksi di sini.</p>
        {inap.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {inap.map(kartuInap)}
          </div>
        ) : (
          <div className="card p-5 mt-4">
            <p className="text-muted">Tidak ada hewan yang sedang atau akan menginap.</p>
          </div>
        )}
      </main>
      <BannerBottom />
    </div>
  )
}
export default Staff
