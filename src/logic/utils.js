/* HELPER UMUM + PEMETAAN BARIS DATABASE
    Fungsi murni tanpa state: format uang/tanggal, konstanta toko,
    helper <dialog>, dan mapper yang mengubah baris Supabase menjadi
    bentuk yang dipakai komponen. Tidak ada data dummy di sini.
    semua data asli datang dari Supabase lewat modul logic lain. */
import { prodImg, katImg } from '../supabase.js';

export const rp = (n) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
export const JENIS_HEWAN = ['Kucing', 'Anjing', 'Kelinci', 'Burung'];

/* Label tampilan untuk nilai status mentah dari database. Nilai
    yang tersimpan di database (misalnya "menunggu_konfirmasi")
    tidak pernah ditampilkan apa adanya ke pengguna; semua tempat
    yang menampilkan status memakai peta ini lewat labelStatus().
    Logika program tetap memakai nilai mentahnya, hanya teks yang
    tampil yang berubah. Nilai yang tidak dikenal ditampilkan apa
    adanya supaya data baru tetap terbaca. */
export const STATUS_LABEL = {
  menunggu_konfirmasi: 'Menunggu Konfirmasi',
  diterima: 'Diterima',
  sedang_digrooming: 'Sedang Digrooming',
  menginap: 'Menginap',
  menunggu_pembayaran: 'Menunggu Pembayaran',
  diproses: 'Diproses',
  dikirim: 'Dikirim',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
  dibatalakan: 'Dibatalkan',
  aktif: 'Aktif',
  dijeda: 'Dijeda',
  nonaktif: 'Nonaktif',
  tersedia: 'Tersedia',
  terisi: 'Terisi',
  perawatan: 'Perawatan',
};
export const labelStatus = (v) => STATUS_LABEL[v] || v;

/* Label tampilan untuk peran pengguna (kolom user_privilege).
    Sama seperti status: nilai mentahnya hanya untuk logika,
    teks yang tampil memakai peta ini lewat labelPeran(). */
export const ROLE_LABEL = {
  admin: 'Admin',
  customer: 'Pelanggan',
  staff_groomer: 'Staff Groomer',
  vet: 'Dokter Hewan',
};
export const labelPeran = (v) => ROLE_LABEL[v] || v;

export function tanggalLokal(d = new Date()) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().split('T')[0];
}
export const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? JSON.parse(JSON.stringify(fallback)) : JSON.parse(v);
  } catch { return JSON.parse(JSON.stringify(fallback)); }
}
export function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {

  /* abaikan */
} }

/* helper <dialog>: showModal tidak tersedia di semua lingkungan,
    jadi sediakan fallback membuka dialog lewat atribut open */
export function openDialog(dlg) {
  if (!dlg) return;
  if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); }
  else dlg.setAttribute('open', '');
}
export function closeDialog(dlg) {
  if (!dlg) return;
  if (typeof dlg.close === 'function') dlg.close();
  else dlg.removeAttribute('open');
}

/* gambar default kategori datang dari DATABASE: kolom
    categories.gambar_default berisi nama file gambarnya
    (diisi admin saat membuat kategori, atau oleh file SQL
    03-isi-dummy.sql untuk kategori bawaan). Tidak ada peta
    nama-file gambar yang ditulis di kode. Nama file itu disusun
    menjadi dua alamat Storage berurutan: pertama bucket
    "placeholder" lewat katImg (img), tempat file gambar default
    kategori bawaan dan kategori buatan admin diunggah; kedua
    bucket "produk" lewat prodImg (imgProduk), tempat file
    gambar kategori lama tinggal. ProdImg mencoba keduanya
    secara berurutan sesudah foto produk sendiri. Bila semua
    sumber gambar gagal, cadangan terakhirnya emoji hewan umum
    dari kode di mapProduct ini, dipilih menurut jenis produknya. */
export function mapProduct(row) {
  const variants = [...(row.product_variants || [])].sort((a, b) => a.id_variant - b.id_variant);
  const v = variants[0] || {};
  const kat = row.categories?.nama_kategori || '';
  const brand = row.brands?.nama_brand || '';
  const teks = (row.nama_produk + ' ' + (row.deskripsi || '')).toLowerCase();
  const isCat = /kucing|whiskas|me-o|royal canin|happy cat|sheba/.test(teks);
  const isDog = /anjing|pedigree|pro plan/.test(teks);
  const cats = [];
  if (isCat) cats.push('Cat');
  if (isDog) cats.push('Dog');
  if (/makanan|snack/.test(kat.toLowerCase())) cats.push('Food');
  if (/obat|vitamin|suplemen/.test(kat.toLowerCase())) cats.push('Obat');
  if (/aksesoris|mainan|kandang|peralatan/.test(kat.toLowerCase())) cats.push('Accessories');
  const gd = row.categories?.gambar_default || '';
  const img = gd ? katImg(gd) : '';
  const imgProduk = gd ? prodImg(gd) : '';
  return {
    id: row.id_product,
    id_product: row.id_product,
    nama_produk: row.nama_produk,
    cats,
    nama_kategori: kat,
    nama_brand: brand,
    deskripsi: row.deskripsi || '',
    aturan_dosis_pakai: row.aturan_dosis_pakai || null,
    img,
    imgProduk,
    emoji: isDog ? '🐶' : isCat ? '🐱' : '🐾',
    price: Number(v.harga ?? 0),
    stock: v.stok ?? 0,
    aktif: row.aktif !== false,
    variant: {
      id_variant: v.id_variant ?? row.id_product, product_id: row.id_product,
      sku: v.sku || null, nama_varian: v.nama_varian || 'Standard',
      harga: Number(v.harga ?? 0), stok: v.stok ?? 0,
    },
  };
}

/* teks tampilan layanan (ringkasan, daftar fasilitas, tanda
    populer) tinggal di baris layanannya sendiri pada tabel
    services, jadi mengganti nama layanan tidak menghilangkan
    deskripsinya. Layanan tanpa isian tampil tanpa blok deskripsi,
    sama seperti sebelumnya. */
export function mapService(row) {
  return {
    id_service: row.id_service, nama_layanan: row.nama_layanan,
    tipe_layanan: row.tipe_layanan, harga_layanan: Number(row.harga_layanan),
    durasi_menit: row.durasi_menit,
    ringkas: row.ringkasan || undefined,
    fasilitas: Array.isArray(row.fasilitas) ? row.fasilitas : [],
    populer: row.populer === true,
  };
}
export function mapBranch(row) {
  return {
    id_branch: row.id_branch, nama_cabang: row.nama_cabang, kota: row.kota,
    alamat: row.alamat, jam_operasional: row.jam_operasional ?? null,
    no_telepon: row.no_telepon ?? null, kapasitas_kandang: row.kapasitas_kandang ?? null,
  };
}
export function mapVet(row) {

  /* Tabel.sql: veterinarians hanya punya id_dokter, nama_dokter,
      no_telepon. */
  return {
    id_dokter: row.id_dokter, nama_dokter: row.nama_dokter,
    spesialisasi: null, branch_id: null,
    jadwal_praktik: null, pengalaman_tahun: null,
    no_telepon: row.no_telepon ?? null,
  };
}
export function mapKennel(row) {

  /* Tabel.sql: kennels = nomor_kandang + status_kandang (enum
      tersedia/terisi/perawatan); tidak ada harga/kapasitas. */
  return {
    id_kennel: row.id_kennel, branch_id: row.branch_id,
    nomor_kandang: row.nomor_kandang, nama_kandang: row.nomor_kandang,
    tipe_kandang: row.tipe_kandang, status_kandang: row.status_kandang,
    harga_per_malam: null, kapasitas: null, status: row.status_kandang,
  };
}
export function mapMedrec(row) {
  return {
    id_medical_record: row.id_medical_record, pet_id: row.pet_id, booking_id: row.booking_id,
    dokter_id: row.dokter_id, diagnosis: row.diagnosis, resep_obat: row.resep_obat,
    tindakan: row.tindakan, record_date: String(row.record_date).slice(0, 10),
  };
}
export function mapBooking(row) {
  return {
    id_booking: row.id_booking, booking_code: row.booking_code,
    user_id: row.user_id, pet_id: row.pet_id, service_id: row.service_id,
    branch_id: row.branch_id, kennel_id: row.kennel_id, dokter_id: row.dokter_id ?? null,
    staff_groomer_id: row.staff_groomer_id ?? null,
    booking_time: String(row.booking_time).slice(0, 16),
    check_in_time: row.check_in_time ? String(row.check_in_time).slice(0, 10) : null,
    check_out_time: row.check_out_time ? String(row.check_out_time).slice(0, 10) : null,
    total_biaya: Number(row.total_biaya), status_booking: row.status_booking,
  };
}
export function mapOrder(row, detailRows, nameByVariant) {
  const details = detailRows.map((d) => ({
    id_variant: d.variant_id,
    nama_produk: nameByVariant[d.variant_id] || ('Varian #' + d.variant_id),
    jumlah: d.jumlah, harga_satuan: Number(d.harga_satuan), subtotal: Number(d.subtotal),
  }));
  return {
    id_order: row.id_order, user_id: row.user_id,
    subscription_id: row.subscription_id, tanggal_order: row.tanggal_order,
    total_harga: Number(row.total_harga), status_order: row.status_order,
    details,
    buyer: row.nama_penerima
      ? { nama_lengkap: row.nama_penerima, no_hp: row.no_hp_penerima, alamat: row.alamat_pengiriman }
      : { nama_lengkap: null, no_hp: null, alamat: null },
    pay: row.metode_pembayaran || null, ongkir: Number(row.ongkir ?? 0), diskon: Number(row.diskon ?? 0),
    subtotal: details.reduce((a, d) => a + d.subtotal, 0),
  };
}
export function mapProdReview(row) {
  return {
    id_review: row.id_review, product_id: row.product_id, user_id: row.user_id,
    rating: row.rating, ulasan: row.ulasan, tanggal_ulasan: String(row.tanggal_ulasan).slice(0, 10),
  };
}
export function mapClinicReview(row) {
  return {
    id_review: row.id_review, user_id: row.user_id,
    target_type: row.target_type, target_id: row.target_id,
    rating: row.rating, ulasan: row.ulasan, tanggal_ulasan: String(row.tanggal_ulasan).slice(0, 10),
  };
}
export function mapSubDetail(row, priceByVariant) {

  /* Tabel.sql: subscription_details tidak punya harga_satuan.
      harga diambil dari product_variants. */
  return {
    id_subscription_detail: row.id_subscription_detail, subscription_id: row.subscription_id,
    variant_id: row.variant_id, jumlah: row.jumlah,
    harga_satuan: priceByVariant?.get(row.variant_id) ?? 0,
  };
}
