import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useToast } from './toast.jsx';
import { mapService, mapBranch, mapVet, mapKennel, mapBooking, mapMedrec, mapClinicReview } from './utils.js';
import { ambilPengaturan, parsePengaturan } from './pengaturan.js';

/* BOOKING / KLINIK: layanan (services), cabang (branches), dokter
    (veterinarians), kandang (kennels), booking (service_bookings),
    rekam medis (pet_medical_records), dan ulasan klinik/dokter
    (clinic_reviews). Semua dari Supabase. CRUD data master klinik
    untuk panel admin tinggal di sini juga. */
const BookingContext = createContext(null);
export const useBooking = () => useContext(BookingContext);

export function BookingProvider({ children }) {
  const [services, setServices] = useState([]);
  const [branches, setBranches] = useState([]);
  const [vets, setVets] = useState([]);
  const [kennels, setKennels] = useState([]);
  const [medrecs, setMedrecs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [pengaturan, setPengaturan] = useState(() => parsePengaturan(null));
  const [bookingReady, setBookingReady] = useState(!supabase);
  const toast = useToast();

  /* pengaturan toko dari tabel pengaturan, sumber daftar jam
      booking. Nilainya jatuh ke bawaan di kode bila tabelnya
      belum ada, kosong, atau tidak terjangkau. */
  useEffect(() => {
    let alive = true;
    ambilPengaturan().then((p) => { if (alive) setPengaturan(p); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    (async () => {
      try {
        const [svcRes, brRes, vetRes, kenRes, bkRes, mrRes, rvRes] = await Promise.all([
          supabase.from('services').select('*').order('id_service'),
          supabase.from('branches').select('*').order('id_branch'),
          supabase.from('veterinarians').select('*').order('id_dokter'),
          supabase.from('kennels').select('*').order('id_kennel'),
          supabase.from('service_bookings').select('*').order('id_booking'),
          supabase.from('pet_medical_records').select('*').order('id_medical_record'),
          supabase.from('clinic_reviews').select('*').order('id_review'),
        ]);
        if (!alive) return;
        if (!svcRes.error && svcRes.data) setServices(svcRes.data.map(mapService));
        if (!brRes.error && brRes.data) setBranches(brRes.data.map(mapBranch));
        if (!vetRes.error && vetRes.data) setVets(vetRes.data.map(mapVet));
        if (!kenRes.error && kenRes.data) setKennels(kenRes.data.map(mapKennel));
        if (!bkRes.error && bkRes.data) setBookings(bkRes.data.map(mapBooking));
        if (!mrRes.error && mrRes.data) setMedrecs(mrRes.data.map(mapMedrec));
        if (!rvRes.error && rvRes.data) setReviews(rvRes.data.map(mapClinicReview));
      } catch {

        /* Supabase tidak terjangkau -> data klinik kosong */
      }

      /* Muatan awal dianggap selesai apa pun hasilnya. Halaman yang
          menunggu data ini memakai bookingReady untuk menghentikan
          layar tunggu, jadi penanda ini wajib menyala juga saat query
          gagal atau hasilnya kosong. */
      if (alive) setBookingReady(true);
    })();
    return () => { alive = false; };
  }, []);

  const serviceById = (id) => services.find((s) => s.id_service === Number(id));
  const branchById = (id) => branches.find((b) => b.id_branch === Number(id));
  const vetById = (id) => vets.find((v) => v.id_dokter === Number(id));
  const kennelById = (id) => kennels.find((k) => k.id_kennel === Number(id));

  /* booking -> service_bookings */
  async function addBooking(data) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const waktu = String(data.booking_time).replace('T', ' ') + ':00';

    /* Booking klinik yang memakai dokter dicek dulu ke database saat
        itu juga: dokter yang sama tidak boleh punya dua janji pada
        tanggal dan jam yang sama. Booking yang sudah dibatalkan tidak
        dihitung, jadi jamnya bebas dipakai lagi. Pemeriksaan ini
        membaca data terbaru dari database, bukan daftar booking yang
        sudah dimuat halaman, supaya janji yang baru dibuat pengguna
        lain tetap terlihat. Bila pemeriksaannya sendiri gagal, proses
        lanjut ke penyimpanan seperti biasa. */
    if (data.dokter_id) {
      const { data: bentrok, error: errCek } = await supabase.from('service_bookings')
        .select('id_booking')
        .eq('dokter_id', data.dokter_id)
        .eq('booking_time', waktu)
        .neq('status_booking', 'dibatalkan');
      if (!errCek && bentrok && bentrok.length > 0) {
        toast('Dokter yang dipilih sudah memiliki janji pada tanggal dan jam tersebut. Silakan pilih jam atau hari lain.');
        return null;
      }
    }
    const code = 'PC-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const { data: row, error } = await supabase.from('service_bookings').insert({
      booking_code: code,
      user_id: data.user_id, pet_id: data.pet_id,
      service_id: data.service_id, branch_id: data.branch_id,
      kennel_id: data.kennel_id ?? null,
      dokter_id: data.dokter_id ?? null,
      booking_time: waktu,
      check_in_time: data.check_in_time ? data.check_in_time + ' 09:00:00' : null,
      check_out_time: data.check_out_time ? data.check_out_time + ' 09:00:00' : null,
      status_booking: 'menunggu_konfirmasi',
      total_biaya: data.total_biaya,
    }).select().single();
    if (error || !row) { toast('Booking gagal disimpan ke database. Silakan coba lagi.'); return null; }
    const mapped = mapBooking(row);
    setBookings((prev) => [...prev, mapped]);
    return mapped;
  }

  /* panel staff: klaim tugas + ubah status booking */
  async function claimBooking(id_booking, userId) {
    if (!supabase) { toast('Database belum tersambung.'); return false; }
    const { error } = await supabase.from('service_bookings')
      .update({ staff_groomer_id: userId }).eq('id_booking', id_booking);
    if (error) { toast('Tugas gagal diambil. Silakan coba lagi.'); return false; }
    setBookings((prev) => prev.map((b) => (b.id_booking === id_booking ? { ...b, staff_groomer_id: userId } : b)));
    return true;
  }
  async function setBookingStatus(id_booking, status) {
    if (!supabase) { toast('Database belum tersambung.'); return false; }
    const { error } = await supabase.from('service_bookings')
      .update({ status_booking: status }).eq('id_booking', id_booking);
    if (error) { toast('Status booking gagal diubah. Silakan coba lagi.'); return false; }
    setBookings((prev) => prev.map((b) => (b.id_booking === id_booking ? { ...b, status_booking: status } : b)));
    return true;
  }

  /* ulasan layanan/dokter -> clinic_reviews */
  async function addReview(r) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const { data: row, error } = await supabase.from('clinic_reviews').insert({
      user_id: r.user_id, target_type: r.target_type, target_id: r.target_id,
      rating: r.rating, ulasan: r.ulasan,
    }).select().single();
    if (error || !row) { toast('Ulasan gagal disimpan ke database. Silakan coba lagi.'); return null; }
    const mapped = mapClinicReview(row);
    setReviews((prev) => [...prev, mapped]);
    return mapped;
  }

  /* panel admin: data master klinik */
  async function addVet(data) {

    /* Tabel.sql: veterinarians = nama_dokter, no_str (UNIK, wajib), no_telepon. */
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const { data: row, error } = await supabase.from('veterinarians').insert({
      nama_dokter: data.nama_dokter, no_str: data.no_str,
      no_telepon: data.no_telepon || null,
    }).select().single();
    if (error || !row) { toast('Dokter gagal disimpan ke database. Pastikan nomor STR belum dipakai oleh dokter lain.'); return null; }
    const mapped = mapVet(row);
    setVets((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteVet(id) {
    if (!supabase) return;
    const { error } = await supabase.from('veterinarians').delete().eq('id_dokter', id);
    if (error) { toast('Dokter gagal dihapus dari database. Silakan coba lagi.'); return; }
    setVets((prev) => prev.filter((v) => v.id_dokter !== id));
  }
  async function addService(data) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const { data: row, error } = await supabase.from('services').insert({
      nama_layanan: data.nama_layanan, tipe_layanan: data.tipe_layanan,
      harga_layanan: data.harga_layanan, durasi_menit: data.durasi_menit ?? null,
    }).select().single();
    if (error || !row) { toast('Layanan gagal disimpan ke database. Silakan coba lagi.'); return null; }
    const mapped = mapService(row);
    setServices((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteService(id) {
    if (!supabase) return;
    const { error } = await supabase.from('services').delete().eq('id_service', id);
    if (error) { toast('Layanan gagal dihapus dari database. Silakan coba lagi.'); return; }
    setServices((prev) => prev.filter((s) => s.id_service !== id));
  }
  async function addBranch(data) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const { data: row, error } = await supabase.from('branches').insert({
      nama_cabang: data.nama_cabang, kota: data.kota || null,
      alamat: data.alamat || null, no_telepon: data.no_telepon || null,
      kapasitas_kandang: data.kapasitas_kandang ?? 0,
    }).select().single();
    if (error || !row) { toast('Cabang gagal disimpan ke database. Silakan coba lagi.'); return null; }
    const mapped = mapBranch(row);
    setBranches((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteBranch(id) {
    if (!supabase) return;
    const { error } = await supabase.from('branches').delete().eq('id_branch', id);
    if (error) { toast('Cabang gagal dihapus dari database. Silakan coba lagi.'); return; }
    setBranches((prev) => prev.filter((b) => b.id_branch !== id));
  }
  async function addKennel(data) {

    /* Tabel.sql: kennels = branch_id, nomor_kandang, tipe_kandang,
        status_kandang (tersedia/terisi/perawatan). */
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const statusK = data.status || 'tersedia';
    const { data: row, error } = await supabase.from('kennels').insert({
      branch_id: data.branch_id, nomor_kandang: data.nama_kandang,
      tipe_kandang: data.tipe_kandang || null, status_kandang: statusK,
    }).select().single();
    if (error || !row) { toast('Kennel gagal disimpan ke database. Silakan coba lagi.'); return null; }
    const mapped = mapKennel(row);
    setKennels((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteKennel(id) {
    if (!supabase) return;
    const { error } = await supabase.from('kennels').delete().eq('id_kennel', id);
    if (error) { toast('Kennel gagal dihapus dari database. Silakan coba lagi.'); return; }
    setKennels((prev) => prev.filter((k) => k.id_kennel !== id));
  }
  async function addMedrec(data) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const { data: row, error } = await supabase.from('pet_medical_records').insert({
      pet_id: data.pet_id, booking_id: data.booking_id ?? null, dokter_id: data.dokter_id,
      diagnosis: data.diagnosis, resep_obat: data.resep_obat, tindakan: data.tindakan,
    }).select().single();
    if (error || !row) { toast('Rekam medis gagal disimpan ke database. Silakan coba lagi.'); return null; }
    const mapped = mapMedrec(row);
    setMedrecs((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteMedrec(id) {
    if (!supabase) return;
    const { error } = await supabase.from('pet_medical_records').delete().eq('id_medical_record', id);
    if (error) { toast('Rekam medis gagal dihapus dari database. Silakan coba lagi.'); return; }
    setMedrecs((prev) => prev.filter((m) => m.id_medical_record !== id));
  }

  const value = {
    SERVICES: services, BRANCHES: branches, VETS: vets, KENNELS: kennels,
    medrecs, bookings, reviews, bookingReady, jamBooking: pengaturan.jamBooking,
    serviceById, branchById, vetById, kennelById,
    addBooking, addReview, claimBooking, setBookingStatus,
    addVet, deleteVet, addService, deleteService, addBranch, deleteBranch,
    addKennel, deleteKennel, addMedrec, deleteMedrec,
  };
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}
