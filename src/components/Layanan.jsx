import './css/HomeStyle.css'
import './css/LayananStyle.css'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import LoadingCat from './LoadingCat.jsx'
import { useBooking } from '../logic/booking.jsx'
import { useAuth } from '../logic/auth.jsx'
import { rp } from '../logic/utils.js'
import BookingGroomingForm from './Form/BookingGroomingForm.jsx'

/* Form booking di halaman ini mengikuti tabel service_bookings:
  user_id, pet_id, service_id, branch_id, booking_time, total_biaya. */

/* Grooming Basic, Premium, Anti Kutu */
const PAKET_UNGGULAN = [1, 2, 18];

function Layanan() {
  const booking = useBooking();
  const auth = useAuth();
  const [serviceId, setServiceId] = useState('');

  function pilihPaket(id) {
    setServiceId(String(id));
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="bg-page text-ink font-body ContentWrapper">
      <LoadingCat show={!booking.bookingReady} />
      <BannerTop />

      <main>
        <section className="bg-(--tint-1)">
          <div className="max-w-6xl mx-auto px-4 sm:px-5 py-10 sm:py-14 text-center md:text-left">
            <h1 className="font-display text-3xl sm:text-5xl font-bold">Grooming</h1>
            <p className="mt-2 max-w-xl mx-auto md:mx-0 text-muted">Pilih paket perawatan yang sesuai untuk hewan
              kesayanganmu. Dikerjakan groomer berpengalaman, di cabang terdekat.</p>
            <p className="mt-3 text-sm font-semibold text-muted">Senin sampai Sabtu, pukul 08.00 sampai 20.00 (libur nasional tutup)
            </p>
          </div>
        </section>

        <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-5 pt-10 pb-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">Pilih paket</h2>
          <p className="mt-1 text-muted">Harga sama untuk kucing dan anjing.</p>

          <div id="paket-grid" className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {PAKET_UNGGULAN.map((id) => {
              const p = booking.serviceById(id);

              /* data layanan belum termuat dari database */
              if (!p) return null;
              const aktif = serviceId === String(id);
              const garis = 'border-t-[1.5px] border-(--line)';
              return (
                <article key={id} data-paket={id} data-aktif={String(aktif)}
                  className="card group relative flex h-full flex-col border-2! border-(--line)! data-[aktif=true]:border-(--brand-strong)! hover:transform-none!">
                  {p.populer && <span className="tag absolute top-4 right-4">Paling populer</span>}
                  <div className="p-6">
                    <h3 className={`font-display text-xl font-semibold ${p.populer ? 'pr-28' : ''}`}>{p.nama_layanan}</h3>
                    <p className="mt-1 min-h-10 text-sm text-muted">{p.ringkas}</p>
                  </div>
                  <div className={`px-6 py-4 ${garis}`}>
                    <p className="font-display text-3xl font-bold text-brand-strong">{rp(p.harga_layanan)}</p>
                    <p className="text-sm font-semibold text-muted">±{p.durasi_menit} menit</p>
                  </div>
                  <ul className={`grid flex-1 content-start gap-2 px-6 py-4 text-sm ${garis}`}>
                    {p.fasilitas.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-(--brand-strong)" aria-hidden="true"></span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className={`p-6 ${garis}`}>
                    <button type="button" aria-pressed={String(aktif)} onClick={() => pilihPaket(id)}
                      className="w-full cursor-pointer rounded-full border-[1.5px] border-(--brand-strong) bg-transparent px-6 py-3 font-bold text-(--brand-strong) hover:bg-(--tint-1) group-data-[aktif=true]:bg-(--brand) group-data-[aktif=true]:text-(--on-brand) group-data-[aktif=true]:hover:bg-(--brand)">{aktif ? 'Paket dipilih' : 'Pilih paket'}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="booking" className="max-w-6xl mx-auto px-4 sm:px-5 pb-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">Booking grooming</h2>
          <p className="mt-1 text-muted">Isi data berikut, kami akan konfirmasi jadwalnya.</p>

          {!auth.user && (
            <div className="sub-banner mt-4 max-w-xl">Kamu belum masuk. Booking membutuhkan akun supaya tercatat atas nama hewanmu. <Link to="/account" className="back-link">Masuk atau buat akun</Link></div>
          )}

          <BookingGroomingForm serviceId={serviceId} setServiceId={setServiceId} />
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
export default Layanan
