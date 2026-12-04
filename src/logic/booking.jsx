import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useToast } from './toast.jsx';
import { load, save, uid, mapService, mapBranch, mapVet, mapKennel, mapBooking, mapMedrec } from './utils.js';

/* =====================================================================
   BOOKING / KLINIK — layanan (services), cabang (branches), dokter
   (veterinarians), kandang (kennels), booking (service_bookings),
   dan rekam medis (pet_medical_records). Semua dari Supabase.
   Ulasan layanan/dokter adalah satu-satunya yang disimpan lokal:
   Tabel.sql memang tidak punya tabel untuk ulasan klinik.
   CRUD data master klinik untuk panel admin tinggal di sini juga.
   ===================================================================== */
const BookingContext = createContext(null);
export const useBooking = () => useContext(BookingContext);

const REVIEWS_KEY = 'pawcare_reviews_v3';

export function BookingProvider({ children }) {
  const [services, setServices] = useState([]);
  const [branches, setBranches] = useState([]);
  const [vets, setVets] = useState([]);
  const [kennels, setKennels] = useState([]);
  const [medrecs, setMedrecs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState(() => load(REVIEWS_KEY, []));
  const toast = useToast();

  useEffect(() => { save(REVIEWS_KEY, reviews); }, [reviews]);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    (async () => {
      try {
        const [svcRes, brRes, vetRes, kenRes, bkRes, mrRes] = await Promise.all([
          supabase.from('services').select('*').order('id_service'),
          supabase.from('branches').select('*').order('id_branch'),
          supabase.from('veterinarians').select('*').order('id_dokter'),
          supabase.from('kennels').select('*').order('id_kennel'),
          supabase.from('service_bookings').select('*').order('id_booking'),
          supabase.from('pet_medical_records').select('*').order('id_medical_record'),
        ]);
        if (!alive) return;
        if (!svcRes.error && svcRes.data) setServices(svcRes.data.map(mapService));
        if (!brRes.error && brRes.data) setBranches(brRes.data.map(mapBranch));
        if (!vetRes.error && vetRes.data) setVets(vetRes.data.map(mapVet));
        if (!kenRes.error && kenRes.data) setKennels(kenRes.data.map(mapKennel));
        if (!bkRes.error && bkRes.data) setBookings(bkRes.data.map(mapBooking));
        if (!mrRes.error && mrRes.data) setMedrecs(mrRes.data.map(mapMedrec));
      } catch { /* Supabase tidak terjangkau -> data klinik kosong */ }
    })();
    return () => { alive = false; };
  }, []);

  const serviceById = (id) => services.find((s) => s.id_service === Number(id));
  const branchById = (id) => branches.find((b) => b.id_branch === Number(id));
  const vetById = (id) => vets.find((v) => v.id_dokter === Number(id));
  const kennelById = (id) => kennels.find((k) => k.id_kennel === Number(id));

  /* ----- booking -> service_bookings ----- */
  async function addBooking(data) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const code = 'PC-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const { data: row, error } = await supabase.from('service_bookings').insert({
      booking_code: code,
      user_id: data.user_id, pet_id: data.pet_id,
      service_id: data.service_id, branch_id: data.branch_id,
      kennel_id: data.kennel_id ?? null,
      booking_time: String(data.booking_time).replace('T', ' ') + ':00',
      check_in_time: data.check_in_time ? data.check_in_time + ' 09:00:00' : null,
      check_out_time: data.check_out_time ? data.check_out_time + ' 09:00:00' : null,
      status_booking: 'menunggu_konfirmasi',
      total_biaya: data.total_biaya,
    }).select().single();
    if (error || !row) { toast('Gagal menyimpan booking ke database'); return null; }
    const mapped = mapBooking(row);
    setBookings((prev) => [...prev, mapped]);
    if (data.dokter_id) {
      const { data: rec, error: recErr } = await supabase.from('pet_medical_records').insert({
        pet_id: data.pet_id, booking_id: row.id_booking, dokter_id: data.dokter_id,
        tindakan: data.tindakan || null,
        record_date: String(data.booking_time).replace('T', ' ') + ':00',
      }).select().single();
      if (recErr || !rec) toast('Booking tersimpan, tapi dokter yang dipilih gagal dicatat');
      else setMedrecs((prev) => [...prev, mapMedrec(rec)]);
    }
    return mapped;
  }

  async function addMedrec(data) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const row = {
      pet_id: data.pet_id, booking_id: data.booking_id ?? null, dokter_id: data.dokter_id,
      diagnosis: data.diagnosis || null, resep_obat: data.resep_obat || null,
      tindakan: data.tindakan || null,
    };
    if (data.record_date) row.record_date = String(data.record_date).replace('T', ' ') + ':00';
    const { data: rec, error } = await supabase.from('pet_medical_records').insert(row).select().single();
    if (error || !rec) { toast('Gagal menyimpan rekam medis ke database'); return null; }
    const mapped = mapMedrec(rec);
    setMedrecs((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteMedrec(id) {
    if (!supabase) return;
    const { error } = await supabase.from('pet_medical_records').delete().eq('id_medical_record', id);
    if (error) { toast('Gagal menghapus rekam medis di database'); return; }
    setMedrecs((prev) => prev.filter((m) => m.id_medical_record !== id));
  }

  /* ----- ulasan layanan/dokter (lokal — tidak ada tabelnya) ----- */
  function addReview(r) { setReviews((prev) => [...prev, { id_review: uid('r'), ...r }]); }

  /* ----- panel admin: data master klinik ----- */
  async function addVet(data) {
    /* Tabel.sql: veterinarians = nama_dokter, no_str (UNIK, wajib), no_telepon. */
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const { data: row, error } = await supabase.from('veterinarians').insert({
      nama_dokter: data.nama_dokter, no_str: data.no_str,
      no_telepon: data.no_telepon || null,
    }).select().single();
    if (error || !row) { toast('Gagal menyimpan dokter ke database (no. STR harus unik)'); return null; }
    const mapped = mapVet(row);
    setVets((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteVet(id) {
    if (!supabase) return;
    const { error } = await supabase.from('veterinarians').delete().eq('id_dokter', id);
    if (error) { toast('Gagal menghapus dokter di database'); return; }
    setVets((prev) => prev.filter((v) => v.id_dokter !== id));
  }
  async function addService(data) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const { data: row, error } = await supabase.from('services').insert({
      nama_layanan: data.nama_layanan, tipe_layanan: data.tipe_layanan,
      harga_layanan: data.harga_layanan, durasi_menit: data.durasi_menit ?? null,
    }).select().single();
    if (error || !row) { toast('Gagal menyimpan layanan ke database'); return null; }
    const mapped = mapService(row);
    setServices((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteService(id) {
    if (!supabase) return;
    const { error } = await supabase.from('services').delete().eq('id_service', id);
    if (error) { toast('Gagal menghapus layanan di database'); return; }
    setServices((prev) => prev.filter((s) => s.id_service !== id));
  }
  async function addBranch(data) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const { data: row, error } = await supabase.from('branches').insert({
      nama_cabang: data.nama_cabang, kota: data.kota || null,
      alamat: data.alamat || null, no_telepon: data.no_telepon || null,
      kapasitas_kandang: data.kapasitas_kandang ?? 0,
    }).select().single();
    if (error || !row) { toast('Gagal menyimpan cabang ke database'); return null; }
    const mapped = mapBranch(row);
    setBranches((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteBranch(id) {
    if (!supabase) return;
    const { error } = await supabase.from('branches').delete().eq('id_branch', id);
    if (error) { toast('Gagal menghapus cabang di database'); return; }
    setBranches((prev) => prev.filter((b) => b.id_branch !== id));
  }
  async function addKennel(data) {
    /* Tabel.sql: kennels = branch_id, nomor_kandang, tipe_kandang,
       status_kandang (tersedia/terisi/perawatan). */
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const statusK = data.status || 'tersedia';
    const { data: row, error } = await supabase.from('kennels').insert({
      branch_id: data.branch_id, nomor_kandang: data.nama_kandang,
      tipe_kandang: data.tipe_kandang || null, status_kandang: statusK,
    }).select().single();
    if (error || !row) { toast('Gagal menyimpan kennel ke database'); return null; }
    const mapped = mapKennel(row);
    setKennels((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteKennel(id) {
    if (!supabase) return;
    const { error } = await supabase.from('kennels').delete().eq('id_kennel', id);
    if (error) { toast('Gagal menghapus kennel di database'); return; }
    setKennels((prev) => prev.filter((k) => k.id_kennel !== id));
  }

  const bookingsView = bookings.map((b) => ({
    ...b,
    dokter_id: medrecs.find((m) => m.booking_id === b.id_booking)?.dokter_id ?? null,
  }));

  const value = {
    SERVICES: services, BRANCHES: branches, VETS: vets, KENNELS: kennels,
    medrecs, bookings: bookingsView, reviews,
    serviceById, branchById, vetById, kennelById,
    addBooking, addReview, addMedrec, deleteMedrec, addVet, deleteVet, addService, deleteService, addBranch, deleteBranch,
    addKennel, deleteKennel,
  };
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}
