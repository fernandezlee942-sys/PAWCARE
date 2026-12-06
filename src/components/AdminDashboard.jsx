import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import LoadingCat from './LoadingCat.jsx';
import { useShop } from '../logic/shop.jsx';
import { useBooking } from '../logic/booking.jsx';
import { usePets } from '../logic/pets.jsx';
import { useAuth } from '../logic/auth.jsx';
import { rp, tanggalLokal, labelStatus, labelPeran } from '../logic/utils.js';

/* DASHBOARD ADMIN: tab pertama Panel Admin.
  Angka agregat (total, SUM pendapatan, hitungan GROUP BY) dihitung
  DI DATABASE lewat view-view dashboard_* di supabase-setup.sql
  bagian 10. Komponen ini hanya SELECT dari view tersebut, lalu
  menampilkannya. Tidak ada hitung agregat di sini.
  Daftar "terbaru" dan peringatan stok menipis dibaca dari data yang
  sudah dimuat provider (orders / bookings / users / products):
  cukup diurutkan dan diambil beberapa teratas, tanpa agregasi. */

/* stok varian pertama <= angka ini dianggap menipis
  (aturan yang sama dengan view dashboard_overview) */
const BATAS_STOK_MENIPIS = 5;

/* urutan tetap untuk rincian status booking; labelnya diambil
  dari peta label bersama di logic/utils.js */
const STATUS_BOOKING = [
  'menunggu_konfirmasi',
  'diterima',
  'sedang_digrooming',
  'menginap',
  'selesai',
].map((status) => [status, labelStatus(status)]);
const NAMA_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/* cari nilai kolom "jumlah" pada baris hasil GROUP BY sebuah view */
function jumlahDari(rows, kolom, nilai) {
  for (const r of rows) {
    if (r[kolom] === nilai) return Number(r.jumlah) || 0;
  }
  return 0;
}

/* satu kartu statistik di baris atas dashboard */
function Kartu({ kunci, label, nilai, sub, sorot }) {
  return (
    <div className="card p-4 sm:p-5" data-stat={kunci} style={sorot ? { background: 'var(--tint-3)' } : undefined}>
      <p className="font-display text-xl sm:text-3xl font-bold text-brand-strong">{nilai}</p>
      <p className="text-sm font-semibold mt-1">{label}</p>
      {sub && <p className="text-xs text-muted mt-0.5">{sub}</p>}
    </div>
  );
}

function AdminDashboard() {
  const shop = useShop();
  const booking = useBooking();
  const pets = usePets();
  const auth = useAuth();

  const [overview, setOverview] = useState(null);
  const [perStatus, setPerStatus] = useState([]);
  const [perJenis, setPerJenis] = useState([]);
  const [perPeran, setPerPeran] = useState([]);
  const [perHari, setPerHari] = useState([]);
  const [dashReady, setDashReady] = useState(!supabase);

  /* ambil kelima view dashboard sekali saat tab ini dibuka */
  useEffect(() => {
    if (!supabase) return;
    let hidup = true;
    (async () => {
      try {
        const [ov, st, jn, pr, hr] = await Promise.all([
          supabase.from('dashboard_overview').select('*').single(),
          supabase.from('dashboard_booking_status').select('*'),
          supabase.from('dashboard_booking_types').select('*'),
          supabase.from('dashboard_users_by_role').select('*'),
          supabase.from('dashboard_daily_orders').select('*'),
        ]);
        if (!hidup) return;
        if (!ov.error && ov.data) setOverview(ov.data);
        if (!st.error && st.data) setPerStatus(st.data);
        if (!jn.error && jn.data) setPerJenis(jn.data);
        if (!pr.error && pr.data) setPerPeran(pr.data);
        if (!hr.error && hr.data) setPerHari(hr.data);
      } catch {

        /* Supabase tidak terjangkau, angka dashboard tetap nol */
      }

      /* Layar tunggu berhenti begitu kelima view selesai dimuat,
        baik muatan itu berhasil, gagal, maupun hasilnya kosong. */
      if (hidup) setDashReady(true);
    })();
    return () => { hidup = false; };
  }, []);

  /* angka kartu statistik dari view dashboard_overview (0 bila
    view belum terisi / database masih kosong) */
  const ov = overview || {};
  const totalUsers = Number(ov.total_users) || 0;
  const totalProducts = Number(ov.total_products) || 0;
  const lowStockCount = Number(ov.low_stock_products) || 0;
  const totalOrders = Number(ov.total_orders) || 0;
  const totalRevenue = Number(ov.total_revenue) || 0;
  const bookingsToday = Number(ov.bookings_today) || 0;
  const bookingsPending = Number(ov.bookings_pending) || 0;
  const petHotelActive = Number(ov.pet_hotel_active) || 0;
  const totalPets = Number(ov.total_pets) || 0;

  const peranTeks =
    jumlahDari(perPeran, 'user_privilege', 'admin') + ' Admin · ' +
    jumlahDari(perPeran, 'user_privilege', 'customer') + ' Customer · ' +
    jumlahDari(perPeran, 'user_privilege', 'staff_groomer') + ' Staff Groomer';

  /* data grafik 7 hari terakhir: susun tanggal dari hari ini mundur,
    lalu cocokkan dengan baris view dashboard_daily_orders per tanggal */
  const hari = [];
  let maksPendapatan = 0;
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const kunci = tanggalLokal(d);
    let jumlah = 0;
    let pendapatan = 0;
    for (const r of perHari) {
      if (String(r.tanggal).slice(0, 10) === kunci) {
        jumlah = Number(r.jumlah_pesanan) || 0;
        pendapatan = Number(r.pendapatan) || 0;
      }
    }
    if (pendapatan > maksPendapatan) maksPendapatan = pendapatan;
    hari.push({ kunci, label: NAMA_HARI[d.getDay()] + ' ' + d.getDate(), jumlah, pendapatan });
  }
  let pesanan7Hari = 0;
  let pendapatan7Hari = 0;
  for (const h of hari) {
    pesanan7Hari += h.jumlah;
    pendapatan7Hari += h.pendapatan;
  }

  /* daftar terbaru: urutkan salinan data provider, ambil 5 teratas */
  const pesananTerbaru = [...shop.orders].sort((a, b) => b.id_order - a.id_order).slice(0, 5);
  const bookingTerbaru = [...booking.bookings]
    .sort((a, b) => String(b.booking_time).localeCompare(String(a.booking_time)))
    .slice(0, 5);
  const userTerbaru = [...auth.users].sort((a, b) => b.id_user - a.id_user).slice(0, 5);

  /* produk stok menipis dari katalog yang sudah dimuat provider */
  const stokMenipis = shop.PRODUCTS
    .filter((p) => p.stock <= BATAS_STOK_MENIPIS)
    .sort((a, b) => a.stock - b.stock);

  return (
    <div>
      <LoadingCat show={!dashReady} />

      {/* kartu statistik (dari view dashboard_overview) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kartu kunci="users" label="Total Pengguna" nilai={totalUsers} sub={peranTeks} />
        <Kartu kunci="products" label="Total Produk" nilai={totalProducts}
          sub={lowStockCount + ' produk stok menipis'} />
        <Kartu kunci="orders" label="Total Pesanan" nilai={totalOrders} sub="semua status pesanan" />
        <Kartu kunci="revenue" label="Total Pendapatan" nilai={rp(totalRevenue)}
          sub="tidak termasuk pesanan dibatalkan" />
        <Kartu kunci="bookings-today" label="Booking Hari Ini" nilai={bookingsToday}
          sub="berdasarkan waktu booking" />
        <Kartu kunci="bookings-pending" label="Menunggu Konfirmasi" nilai={bookingsPending}
          sub="Booking baru yang perlu ditindaklanjuti." sorot />
        <Kartu kunci="pets" label="Hewan Terdaftar" nilai={totalPets} sub="semua hewan pelanggan" />
        <Kartu kunci="pet-hotel" label="Pet Hotel Aktif" nilai={petHotelActive}
          sub="sedang menginap saat ini" />
      </div>

      {/* grafik pendapatan 7 hari terakhir (view dashboard_daily_orders) */}
      <div className="card p-5 mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-xl font-bold">Pendapatan 7 Hari Terakhir</h3>
          <p className="text-sm text-muted">
            Total {rp(pendapatan7Hari)} · {pesanan7Hari} pesanan
          </p>
        </div>
        <div className="mt-4 flex items-end gap-2 sm:gap-3" style={{ height: 170 }}>
          {hari.map((h) => (
            <div key={h.kunci} className="flex-1 h-full flex flex-col items-center justify-end min-w-0"
              data-day={h.kunci}>
              <p className="text-xs font-bold">{h.jumlah > 0 ? h.jumlah : ''}</p>
              <div className="w-full bg-brand-strong rounded-t-lg mt-1"
                style={{ height: (maksPendapatan > 0 ? Math.round((h.pendapatan / maksPendapatan) * 100) : 0) + '%' }}
                title={h.kunci + ': ' + rp(h.pendapatan) + ' (' + h.jumlah + ' pesanan)'} />
              <p className="text-[11px] sm:text-xs text-muted mt-1.5 whitespace-nowrap">{h.label}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted mt-2">Angka di atas batang = jumlah pesanan hari itu. Pesanan dibatalkan tidak dihitung sebagai pendapatan.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mt-6 items-start">

        {/* rincian booking (view GROUP BY status & jenis layanan) */}
        <div className="card p-5">
          <h3 className="font-display text-xl font-bold">Rincian Booking</h3>
          <ul className="mt-3 divide-y-[1.5px] divide-[var(--line)]">
            {STATUS_BOOKING.map(([status, label]) => (
              <li key={status} className="py-2 flex items-center justify-between gap-3">
                <span className="tag">{label}</span>
                <span className="font-display text-lg font-bold" data-status-count={status}>
                  {jumlahDari(perStatus, 'status_booking', status)}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm font-semibold mt-4">Berdasarkan jenis layanan</p>
          <ul className="mt-1.5 divide-y-[1.5px] divide-[var(--line)]">
            {perJenis.map((r) => (
              <li key={r.tipe_layanan} className="py-2 flex items-center justify-between gap-3">
                <span className="text-sm">{r.tipe_layanan}</span>
                <span className="font-bold" data-type-count={r.tipe_layanan}>{Number(r.jumlah) || 0}</span>
              </li>
            ))}
            {perJenis.length === 0 && <li className="py-2 text-sm text-muted">Belum ada booking.</li>}
          </ul>
        </div>

        {/* peringatan stok menipis (katalog dari provider) */}
        <div className="card p-5">
          <h3 className="font-display text-xl font-bold">Stok Menipis</h3>
          <p className="text-sm text-muted mt-1">Produk dengan stok {BATAS_STOK_MENIPIS} atau kurang. Segera restok.</p>
          <ul className="mt-3 divide-y-[1.5px] divide-[var(--line)]">
            {stokMenipis.map((p) => (
              <li key={p.id} className="py-2 flex items-center justify-between gap-3">
                <span className="min-w-0">
                  <span className="font-semibold block truncate">{p.nama_produk}</span>
                  <span className="text-xs text-muted">{p.nama_kategori}</span>
                </span>
                <span className="tag" data-low-stock={p.id_product}>Stok: {p.stock}</span>
              </li>
            ))}
            {stokMenipis.length === 0 && (
              <li className="py-2 text-sm text-muted">Semua stok aman. Tidak ada produk dengan stok {BATAS_STOK_MENIPIS} atau kurang.</li>
            )}
          </ul>
        </div>
      </div>

      {/* aktivitas terbaru */}
      <div className="grid gap-6 lg:grid-cols-3 mt-6 items-start">
        <div className="card p-5">
          <h3 className="font-display text-xl font-bold">Pesanan Terbaru</h3>
          <ul className="mt-3 divide-y-[1.5px] divide-[var(--line)]">
            {pesananTerbaru.map((o) => (
              <li key={o.id_order} className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">#{o.id_order}</span>
                  <span className="tag">{labelStatus(o.status_order)}</span>
                </div>
                <p className="text-sm text-muted mt-0.5">
                  {o.buyer?.nama_lengkap || auth.userById(o.user_id)?.nama_lengkap || 'Pembeli'} · {rp(o.total_harga)}
                </p>
                <p className="text-xs text-muted">{new Date(o.tanggal_order).toLocaleString('id-ID')}</p>
              </li>
            ))}
            {pesananTerbaru.length === 0 && <li className="py-2 text-sm text-muted">Belum ada pesanan.</li>}
          </ul>
        </div>

        <div className="card p-5">
          <h3 className="font-display text-xl font-bold">Booking Terbaru</h3>
          <ul className="mt-3 divide-y-[1.5px] divide-[var(--line)]">
            {bookingTerbaru.map((b) => (
              <li key={b.id_booking} className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{b.booking_code}</span>
                  <span className="tag">{labelStatus(b.status_booking)}</span>
                </div>
                <p className="text-sm text-muted mt-0.5">
                  {pets.petById(b.pet_id)?.nama_hewan || 'Hewan'} · {booking.serviceById(b.service_id)?.nama_layanan || 'Layanan'}
                </p>
                <p className="text-xs text-muted">{String(b.booking_time).replace('T', ' ')}</p>
              </li>
            ))}
            {bookingTerbaru.length === 0 && <li className="py-2 text-sm text-muted">Belum ada booking.</li>}
          </ul>
        </div>

        <div className="card p-5">
          <h3 className="font-display text-xl font-bold">Pengguna Terbaru</h3>
          <ul className="mt-3 divide-y-[1.5px] divide-[var(--line)]">
            {userTerbaru.map((u) => (
              <li key={u.id_user} className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold truncate">{u.nama_lengkap}</span>
                  <span className="tag">{labelPeran(u.user_privilege)}</span>
                </div>
                <p className="text-sm text-muted mt-0.5 truncate">{u.email}</p>
                <p className="text-xs text-muted">
                  {u.created_at ? 'Terdaftar ' + new Date(u.created_at).toLocaleDateString('id-ID') : 'Pengguna #' + u.id_user}
                </p>
              </li>
            ))}
            {userTerbaru.length === 0 && <li className="py-2 text-sm text-muted">Belum ada pengguna.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
export default AdminDashboard;
