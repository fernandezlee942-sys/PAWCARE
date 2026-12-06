import './css/HomeStyle.css'
import { useState } from 'react';
import { Navigate } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import LoadingCat from './LoadingCat.jsx'
import Forbidden from './403.jsx'
import { useShop } from '../logic/shop.jsx'
import { useBooking } from '../logic/booking.jsx'
import { usePets } from '../logic/pets.jsx'
import { useAuth } from '../logic/auth.jsx'
import { rp } from '../logic/utils.js'
import { Seksi } from './Form/AdminShared.jsx'
import FormDokter from './Form/AdminDokterForm.jsx'
import FormLayanan from './Form/AdminLayananForm.jsx'
import FormCabang from './Form/AdminCabangForm.jsx'
import FormKennel from './Form/AdminKennelForm.jsx'
import FormMedrec from './Form/AdminRekamMedisForm.jsx'
import FormProduk from './Form/AdminProdukForm.jsx'
import FormKategoriBrand from './Form/AdminKategoriBrandForm.jsx'
import AdminDashboard from './AdminDashboard.jsx'

/* Panel admin: halaman terbatas peran:
  belum login -> diarahkan ke /account; login tapi bukan admin -> 403.
  Selain ringkasan + tabel, admin bisa INPUT data master (dokter,
  layanan, cabang, kennel, produk, kategori, brand) yang langsung
  muncul sebagai pilihan di form booking dan katalog.
  Kursor bear aktif di halaman ini lewat HomeStyle.css (aturan global). */

/* halaman admin */
function Admin() {
  const shop = useShop();
  const booking = useBooking();
  const pets = usePets();
  const auth = useAuth();

  const [tab, setTab] = useState('dashboard');

  if (!auth.user) return <Navigate to="/account" replace />;
  if (auth.user.user_privilege !== 'admin') return <Forbidden />;

  const bookings = [...booking.bookings].sort((a, b) => String(b.booking_time).localeCompare(String(a.booking_time)));
  const lompat = (id) => document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth' });

  return (
    <div className="bg-page text-ink font-body ContentWrapper">
      <LoadingCat show={!shop.catalogReady || !booking.bookingReady || !pets.petsReady || !auth.authReady} />
      <BannerTop />
      <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 pb-16">
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Panel Admin</h1>
        <p className="mt-1 text-muted">Halo, {auth.user.nama_lengkap}. Ringkasan data PawCare dari database.</p>
        <p className="mt-1 text-sm">
          <span className="tag">{auth.dbOk ? 'Tersambung ke Supabase. Data tersimpan di database.' : 'Database belum tersambung. Periksa file .env, lalu restart npm run dev.'}</span>
        </p>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Panel Admin">
          {[
            ['dashboard', 'Dashboard'],
            ['kelola', 'Kelola Data'],
            ['booking', 'Booking'],
            ['pesanan', 'Pesanan'],
          ].map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id}
              className="btn-ghost px-4 py-2 rounded-full font-bold text-sm"
              style={tab === id ? { background: 'var(--brand-strong)', color: '#fff' } : undefined}
              onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>

        {tab === 'dashboard' && (
          <div className="mt-6">
            <AdminDashboard />
          </div>
        )}

        {tab === 'kelola' && (<>
        <h2 className="font-display text-2xl font-bold mt-10">Kelola data master</h2>
        <p className="mt-1 text-muted">Data yang ditambah di sini langsung muncul sebagai pilihan di form booking dan katalog toko.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[['adm-dokter', 'Dokter'], ['adm-layanan', 'Layanan'], ['adm-cabang', 'Cabang'], ['adm-kennel', 'Kennel'], ['adm-medrec', 'Rekam Medis'], ['adm-produk', 'Produk'], ['adm-katbrand', 'Kategori & Brand']].map(([id, label]) => (
            <button key={id} type="button" className="btn-ghost px-4 py-2 rounded-full font-bold text-sm" onClick={() => lompat(id)}>{label}</button>
          ))}
        </div>

        <Seksi id="adm-dokter" judul="Dokter hewan (veterinarians)" sub="Muncul di tab Dokter dan pilihan dokter pada form booking Vet.">
          <FormDokter />
        </Seksi>

        <Seksi id="adm-layanan" judul="Layanan (services)" sub="Muncul sebagai paket di halaman Grooming dan pilihan layanan di Vet.">
          <FormLayanan />
        </Seksi>

        <Seksi id="adm-cabang" judul="Cabang (branches)" sub="Muncul sebagai pilihan cabang di semua form booking.">
          <FormCabang />
        </Seksi>

        <Seksi id="adm-kennel" judul="Kennel (kennels)" sub="Muncul sebagai pilihan kandang untuk booking Pet Hotel, disaring per cabang dan status tersedia.">
          <FormKennel />
        </Seksi>

        <Seksi id="adm-medrec" judul="Rekam medis (pet_medical_records)" sub="Catatan pemeriksaan dari dokter untuk tiap hewan; muncul di Riwayat saya pada halaman Dokter.">
          <FormMedrec />
        </Seksi>

        <Seksi id="adm-produk" judul="Produk (products + product_variants)" sub="Produk baru langsung tampil di katalog halaman utama lengkap dengan harga dan stok variannya.">
          <FormProduk />
        </Seksi>

        <Seksi id="adm-katbrand" judul="Kategori & brand" sub="Pilihan untuk form produk di atas. Kategori/brand yang masih dipakai produk tidak bisa dihapus dari database.">
          <FormKategoriBrand />
        </Seksi>
        </>)}

        {tab === 'booking' && (<>
        <h2 className="font-display text-2xl font-bold mt-12">Semua booking (service_bookings)</h2>
        <div className="mt-4 overflow-x-auto card">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b-[1.5px] border-line">
                <th className="p-3">Kode</th><th className="p-3">Pemilik</th><th className="p-3">Hewan</th>
                <th className="p-3">Layanan</th><th className="p-3">Dokter</th><th className="p-3">Cabang</th><th className="p-3">Waktu</th>
                <th className="p-3">Total</th><th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id_booking} className="border-b-[1.5px] border-line">
                  <td className="p-3 font-semibold">{b.booking_code}</td>
                  <td className="p-3">{auth.userById(b.user_id)?.nama_lengkap || b.user_id}</td>
                  <td className="p-3">{pets.petById(b.pet_id)?.nama_hewan || '-'}</td>
                  <td className="p-3">{booking.serviceById(b.service_id)?.nama_layanan || b.service_id}</td>
                  <td className="p-3">{b.dokter_id ? (booking.vetById(b.dokter_id)?.nama_dokter || b.dokter_id) : '-'}</td>
                  <td className="p-3">{booking.branchById(b.branch_id)?.nama_cabang || b.branch_id}</td>
                  <td className="p-3">{String(b.booking_time).replace('T', ' ')}</td>
                  <td className="p-3">{rp(b.total_biaya)}</td>
                  <td className="p-3"><span className="tag">{b.status_booking}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>)}

        {tab === 'pesanan' && (<>
        <h2 className="font-display text-2xl font-bold mt-10">Semua pesanan (orders)</h2>
        <div className="mt-4 overflow-x-auto card">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b-[1.5px] border-line">
                <th className="p-3">ID</th><th className="p-3">Pembeli</th><th className="p-3">Tanggal</th>
                <th className="p-3">Item</th><th className="p-3">Total</th><th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {shop.orders.map((o) => (
                <tr key={o.id_order} className="border-b-[1.5px] border-line">
                  <td className="p-3 font-semibold">{o.id_order}</td>
                  <td className="p-3">{o.buyer?.nama_lengkap || auth.userById(o.user_id)?.nama_lengkap || o.user_id}</td>
                  <td className="p-3">{new Date(o.tanggal_order).toLocaleString('id-ID')}</td>
                  <td className="p-3">{o.details.map((d) => `${d.nama_produk} ×${d.jumlah}`).join(', ')}</td>
                  <td className="p-3">{rp(o.total_harga)}</td>
                  <td className="p-3"><span className="tag">{o.status_order}</span></td>
                </tr>
              ))}
              {shop.orders.length === 0 && (
                <tr><td className="p-3 text-muted" colSpan="6">Belum ada pesanan dari toko. Checkout pertama akan muncul di sini.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        </>)}
      </main>
      <BannerBottom />
    </div>
  )
}
export default Admin
