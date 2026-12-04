/* =====================================================================
   HELPER UMUM + PEMETAAN BARIS DATABASE
   Fungsi murni tanpa state: format uang/tanggal, konstanta toko,
   helper <dialog>, dan mapper yang mengubah baris Supabase menjadi
   bentuk yang dipakai komponen. Tidak ada data dummy di sini —
   semua data asli datang dari Supabase lewat modul logic lain.
   ===================================================================== */

export const rp = (n) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
export const JAM = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
export const FREE_SHIP_MIN = 150000;
export const SHIP_FEE = 15000;
export const VOUCHERS = { PAWCARE10: 0.10 };
export const JENIS_HEWAN = ['Kucing', 'Anjing', 'Kelinci', 'Burung'];

export const PET_KOSONG = {
  nama_hewan: '', jenis_hewan: '', ras: '', jenis_kelamin: '',
  tanggal_lahir: '', berat_kg: '', alergi: '', catatan_khusus: '',
};

export function petPayload(userId, f) {
  return {
    user_id: userId,
    nama_hewan: f.nama_hewan.trim(),
    jenis_hewan: f.jenis_hewan,
    ras: f.ras.trim() || null,
    jenis_kelamin: f.jenis_kelamin || null,
    tanggal_lahir: f.tanggal_lahir || null,
    berat_kg: f.berat_kg === '' ? null : Number(f.berat_kg),
    alergi: f.alergi.trim() || null,
    catatan_khusus: f.catatan_khusus.trim() || null,
  };
}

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
export function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* abaikan */ } }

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

/* ----- foto lokal per kategori produk (gambar produk memang masih
   lokal sesuai keputusan; nanti bisa diganti URL Supabase Storage) -- */
const IMG_KAT = {
  'Makanan Kucing': '/produk/makanan-kucing.jpg',
  'Makanan Anjing': '/produk/makanan-anjing.jpg',
  'Pasir Kucing': '/produk/pasir-kucing.jpg',
  'Shampoo': '/produk/sampo-anjing.jpg',
  'Aksesoris': '/produk/kalung-lonceng.jpg',
  'Kandang': '/produk/kandang-kucing.jpg',
  'Peralatan Makan': '/produk/mangkuk-makan.jpg',
  'Vitamin Anjing': '/produk/vitamin-bulu.jpg',
  'Obat Hewan': '/produk/obat-cacing.jpg',
};
const EMOJI_KAT = {
  'Obat Hewan': '💊', 'Vitamin': '💊', 'Vitamin Kucing': '💊', 'Vitamin Anjing': '💊',
  'Suplemen': '💊', 'Pasir Kucing': '🪣', 'Kandang': '🏠', 'Mainan Hewan': '🎾',
  'Mainan Kucing': '🪶', 'Peralatan Makan': '🥣', 'Shampoo': '🧴', 'Snack Hewan': '🦴',
};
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
  let img = IMG_KAT[kat] || '';
  if (kat === 'Makanan Hewan') img = isDog ? '/produk/makanan-anjing.jpg' : '/produk/makanan-kucing.jpg';
  if (kat === 'Mainan Hewan' || kat === 'Mainan Kucing') img = isCat ? '/produk/tongkat-bulu.jpg' : '/produk/bola-karet.jpg';
  if (kat === 'Snack Hewan') img = isDog ? '/produk/camilan-anjing.jpg' : '';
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
    emoji: EMOJI_KAT[kat] || (isDog ? '🐶' : isCat ? '🐱' : '🐾'),
    price: Number(v.harga ?? 0),
    stock: v.stok ?? 0,
    variant: {
      id_variant: v.id_variant ?? row.id_product, product_id: row.id_product,
      sku: v.sku || null, nama_varian: v.nama_varian || 'Standard',
      harga: Number(v.harga ?? 0), stok: v.stok ?? 0,
      tanggal_kadaluarsa: v.tanggal_kadaluarsa || null, berat_gram: v.berat_gram ?? null,
    },
  };
}

/* teks tampilan untuk beberapa layanan (bukan data database —
   tabel services di Tabel.sql memang tidak punya kolom ini) */
const SERVICE_EXTRAS = {
  'Grooming Basic': { ringkas: 'Mandi bersih dan pengeringan.', fasilitas: ['Mandi dengan shampo hewan', 'Pengeringan bulu', 'Cocok untuk perawatan rutin'] },
  'Grooming Premium': { populer: true, ringkas: 'Mandi, potong kuku, bersihkan telinga, sisir bulu.', fasilitas: ['Semua fasilitas Basic', 'Potong kuku', 'Bersihkan telinga', 'Sisir bulu'] },
  'Grooming Anti Kutu': { ringkas: 'Perawatan lengkap dengan potong bulu dan parfum.', fasilitas: ['Semua fasilitas Premium', 'Potong bulu (trimming)', 'Parfum hewan', 'Aksesori pita atau bandana'] },
};
export function mapService(row) {
  return {
    id_service: row.id_service, nama_layanan: row.nama_layanan,
    tipe_layanan: row.tipe_layanan, harga_layanan: Number(row.harga_layanan),
    durasi_menit: row.durasi_menit, ...(SERVICE_EXTRAS[row.nama_layanan] || {}),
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
     no_str, no_telepon. */
  return {
    id_dokter: row.id_dokter, nama_dokter: row.nama_dokter,
    spesialisasi: null, branch_id: null,
    jadwal_praktik: null, pengalaman_tahun: null,
    no_str: row.no_str, no_telepon: row.no_telepon ?? null,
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
    branch_id: row.branch_id, kennel_id: row.kennel_id, dokter_id: null,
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
export function mapSubDetail(row, priceByVariant) {
  /* Tabel.sql: subscription_details tidak punya harga_satuan —
     harga diambil dari product_variants. */
  return {
    id_subscription_detail: row.id_subscription_detail, subscription_id: row.subscription_id,
    variant_id: row.variant_id, jumlah: row.jumlah,
    harga_satuan: priceByVariant?.get(row.variant_id) ?? 0,
  };
}
