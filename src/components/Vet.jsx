import './css/HomeStyle.css'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import LoadingCat from './LoadingCat.jsx'
import { useShop } from '../logic/shop.jsx'
import { useBooking } from '../logic/booking.jsx'
import { usePets } from '../logic/pets.jsx'
import { useAuth } from '../logic/auth.jsx'
import { rp, labelStatus } from '../logic/utils.js'
import BookingKlinikForm, { K } from './Form/BookingKlinikForm.jsx'
import UlasanKlinikForm from './Form/UlasanKlinikForm.jsx'

/* Port penuh Vet.js (dulu 454 baris DOM) ke React.
  Booking mengikuti tabel service_bookings; dokter dari veterinarians,
  cabang dari branches, kennel dari kennels, layanan dari services. */
const TABS = [['dokter', 'Dokter'], ['layanan', 'Layanan klinik'], ['booking', 'Booking'], ['ulasan', 'Ulasan'], ['riwayat', 'Riwayat saya']];

function Kartu({ label, judul, deskripsi, tengah, tombol, onKlik }) {
  return (
    <article className={K.card}>
      <div className="flex-1 p-6">
        <span className="tag">{label}</span>
        <h3 className="mt-3 font-display text-xl font-semibold">{judul}</h3>
        <p className="mt-1 text-sm text-muted">{deskripsi}</p>
      </div>
      <div className={`px-6 py-4 ${K.garis}`}>{tengah}</div>
      <div className={`p-6 ${K.garis}`}>
        <button type="button" className={K.btnGhost} onClick={onKlik}>{tombol}</button>
      </div>
    </article>
  );
}

function Vet() {
  const booking = useBooking();
  const shop = useShop();
  const pets = usePets();
  const auth = useAuth();
  const location = useLocation();
  const dariHash = () => {
    const h = location.hash.replace('#', '');
    return TABS.some((t) => t[0] === h) ? h : 'dokter';
  };
  const [tab, setTab] = useState(dariHash);

  /* eslint-disable-next-line react-hooks/exhaustive-deps */
  useEffect(() => { setTab(dariHash()); }, [location.hash]);
  const [pilihan, setPilihan] = useState({});

  const layananKlinik = booking.SERVICES.filter((s) => s.tipe_layanan !== 'Grooming');

  function bukaTab(nama, naik = false) {
    setTab(nama);
    window.history.replaceState(null, '', '#' + nama);
    if (naik) document.getElementById('view')?.scrollIntoView({ behavior: 'smooth' });
  }

  function rate(type, id) {
    const r = booking.reviews.filter((x) => x.target_type === type && x.target_id === id);
    if (!r.length) return <span className="text-sm text-muted">Belum ada ulasan</span>;
    const a = (r.reduce((s, x) => s + x.rating, 0) / r.length).toFixed(1);
    return <><span className={K.star}>★ {a}</span> <span className="text-sm text-muted">({r.length} ulasan)</span></>;
  }
  const targetNama = (r) => r.target_type === 'doctor'
    ? booking.vetById(r.target_id)?.nama_dokter
    : booking.serviceById(r.target_id)?.nama_layanan;

  function bannerLogin(teks) {
    if (auth.user) return null;
    return <div className="sub-banner mt-4 max-w-xl">{teks} <Link to="/account" className="back-link">Masuk atau buat akun</Link></div>;
  }

  return (
    <div className="bg-page text-ink font-body ContentWrapper">
      <LoadingCat show={!booking.bookingReady || !pets.petsReady || !shop.catalogReady} />
      <BannerTop />
      <main>
        <section className="bg-(--tint-1)">
          <div className="max-w-6xl mx-auto px-4 sm:px-5 pt-10 sm:pt-14 text-center md:text-left">
            <h1 className="font-display text-3xl sm:text-5xl font-bold">Dokter Hewan</h1>
            <p className="mt-2 max-w-xl mx-auto md:mx-0 text-muted">Konsultasi, vaksinasi, dan pet hotel bersama dokter
              hewan berpengalaman, di cabang terdekat.</p>
            <p className="mt-3 text-sm font-semibold text-muted">Senin sampai Sabtu, pukul 08.00 sampai 20.00 (libur nasional tutup)
            </p>
            <nav id="tabs" className="mt-8 flex gap-1 overflow-x-auto text-left" role="tablist" aria-label="Menu dokter">
              {TABS.map(([k, l]) => (
                <button key={k} role="tab" aria-selected={String(k === tab)} onClick={() => bukaTab(k)}
                  className={`px-4 py-2.5 font-bold whitespace-nowrap rounded-t-xl cursor-pointer ${k === tab ? K.tabOn : K.tabOff}`}>{l}</button>
              ))}
            </nav>
          </div>
        </section>
        <section className="max-w-6xl mx-auto px-4 sm:px-5 pt-10 pb-16">
          <div id="view">
            {tab === 'dokter' && (
              <>
                <h2 className={K.h2}>Dokter hewan</h2>
                <p className={K.sub}>Pilih dokter, lalu lanjut booking jadwal.</p>
                <div className={K.grid}>
                  {booking.VETS.map((d) => (
                    <Kartu key={d.id_dokter} label="Dokter Hewan" judul={d.nama_dokter}
                      deskripsi={d.no_telepon ? 'Telp: ' + d.no_telepon : 'Dokter hewan PawCare.'}
                      tengah={rate('doctor', d.id_dokter)}
                      tombol="Booking dokter ini"
                      onKlik={() => { setPilihan({ service: 10, dokter: d.id_dokter }); bukaTab('booking', true); }} />
                  ))}
                </div>
              </>
            )}

            {tab === 'layanan' && (
              <>
                <h2 className={K.h2}>Layanan klinik</h2>
                <p className={K.sub}>Grooming ada di halaman <Link to="/layanan" className="back-link">Layanan</Link>.</p>
                <div className={K.grid}>
                  {layananKlinik.map((s) => (
                    <Kartu key={s.id_service} label={s.tipe_layanan} judul={s.nama_layanan}
                      deskripsi={s.tipe_layanan === 'Pet Hotel' ? 'Harga per malam, kennel bersih dengan pengawasan harian.' : `Durasi ±${s.durasi_menit} menit.`}
                      tengah={<><p className="font-display text-3xl font-bold text-brand-strong">{rp(s.harga_layanan)}</p><div className="mt-1">{rate('service', s.id_service)}</div></>}
                      tombol="Pilih layanan"
                      onKlik={() => { setPilihan({ service: s.id_service }); bukaTab('booking', true); }} />
                  ))}
                </div>
              </>
            )}

            {tab === 'booking' && (
              <BookingKlinikForm pilihan={pilihan} clearPilihan={() => setPilihan({})}
                bannerLogin={bannerLogin} selesai={() => bukaTab('riwayat', true)} />
            )}

            {tab === 'ulasan' && (
              <UlasanKlinikForm targetNama={targetNama} bannerLogin={bannerLogin} />
            )}

            {tab === 'riwayat' && (
              <RiwayatView />
            )}
          </div>
        </section>
      </main>

      <footer className="text-center py-8 px-4 text-sm text-muted border-t-[1.5px] border-line">
        <div className="mb-2 flex flex-wrap justify-center gap-4 font-semibold">
          <Link to="/">Beranda</Link><Link to="/layanan">Layanan</Link><Link to="/vet">Dokter</Link><Link to="/troli">Troli</Link><Link to="/account">Akun</Link>
        </div>
        © 2026 <span className="font-display font-semibold text-brand-strong">PawCare</span>
      </footer>

      <BannerBottom />
    </div>
  )
}

/* TAB RIWAYAT */
function RiwayatView() {
  const shop = useShop();
  const booking = useBooking();
  const pets = usePets();
  const auth = useAuth();
  const u = auth.user;
  const mine = u ? booking.bookings.filter((b) => b.user_id === u.id_user)
    .sort((a, b) => String(b.booking_time).localeCompare(String(a.booking_time))) : [];
  const myPetIds = u ? pets.pets.filter((p) => p.user_id === u.id_user).map((p) => p.id_pet) : [];
  const recs = booking.medrecs.filter((r) => myPetIds.includes(r.pet_id));

  function unduh() {
    const data = {
      service_bookings: booking.bookings, orders: shop.orders,
      product_reviews: shop.productReviews, reviews: booking.reviews,
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'db.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <h2 className={K.h2}>Booking saya</h2>
      {!u && <p className={K.sub}>Masuk dulu untuk melihat booking dan rekam medis hewanmu.</p>}
      <div className={K.grid}>
        {mine.length ? mine.map((b) => (
          <article key={b.id_booking} className={K.panel}>
            <span className="tag">{labelStatus(b.status_booking)}</span>
            <h3 className="mt-3 font-display text-xl font-semibold">{b.booking_code}</h3>
            <p className="mt-1 text-sm text-muted">{booking.serviceById(b.service_id)?.nama_layanan || 'Layanan'}<br />{String(b.booking_time).replace('T', ' ')}</p>
            <p className="mt-3 font-display text-2xl font-bold text-brand-strong">{rp(b.total_biaya)}</p>
          </article>
        )) : <p className="text-muted">Belum ada booking.</p>}
      </div>

      <h2 className={`${K.h2} mt-12`}>Rekam medis hewan</h2>
      <div className={K.grid}>
        {recs.length ? recs.map((r) => (
          <article key={r.id_medical_record} className={K.panel}>
            <h3 className="font-display text-xl font-semibold">{pets.petById(r.pet_id)?.nama_hewan || ''}</h3>
            <p className="mt-1">{r.diagnosis}</p>
            <p className="mt-2 text-sm text-muted">Resep: {r.resep_obat}<br />Tindakan: {r.tindakan}<br />{r.record_date} · {booking.vetById(r.dokter_id)?.nama_dokter || ''}</p>
          </article>
        )) : <p className="text-muted">Belum ada rekam medis.</p>}
      </div>

      <div className={`mt-12 pt-6 ${K.garis}`}>
        <p className="text-sm text-muted">Data booking tersimpan di browser ini. Unduh salinannya untuk dipindahkan ke tim.</p>
        <button type="button" onClick={unduh} className={`mt-3 ${K.btnKecil}`}>Unduh db.json</button>
      </div>
    </>
  );
}
export default Vet
