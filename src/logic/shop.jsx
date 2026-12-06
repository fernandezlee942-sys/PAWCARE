import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from './auth.jsx';
import { usePets } from './pets.jsx';
import { useToast } from './toast.jsx';
import {
  load, save,
  mapProduct, mapOrder, mapProdReview, mapSubDetail,
} from './utils.js';
import { ambilPengaturan, parsePengaturan } from './pengaturan.js';

/* SHOP: katalog produk (products + product_variants + categories +
    brands), troli & wishlist, checkout (orders + order_details),
    ulasan produk (product_reviews), dan langganan
    (auto_subscriptions + subscription_details).
    Semua data dari Supabase; troli saja yang disimpan di localStorage
    (isi keranjang memang urusan browser, bukan data dummy).
    CRUD produk/kategori/brand untuk panel admin juga tinggal di sini
    karena datanya milik katalog. */
const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

/* v5: mulai dari troli kosong (v4 menyimpan sisa troli uji versi lama) */
const CART_KEY = 'pawcare_cart_v5';

/* URL gambar produk di Supabase Storage: bucket "produk", nama file
    = id produk + ".jpg" (1.jpg, 2.jpg, ...). getPublicUrl hanya
    menyusun alamat dan tidak memeriksa file ada. Kalau gambarnya belum
    diunggah, komponen ProdImg jatuh ke foto kategori (bucket "produk") lalu emoji. */
const storageImg = (id) => (supabase ? supabase.storage.from('produk').getPublicUrl(id + '.jpg').data.publicUrl : '');

export function ShopProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [cart, setCart] = useState(() => load(CART_KEY, []));
  const [wish, setWish] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productReviews, setProductReviews] = useState([]);
  const [subs, setSubs] = useState({ auto_subscriptions: [], subscription_details: [] });
  const [pengaturan, setPengaturan] = useState(() => parsePengaturan(null));
  const [catalogReady, setCatalogReady] = useState(false);
  const { user } = useAuth();
  const { myPets } = usePets();
  const toast = useToast();

  useEffect(() => { save(CART_KEY, cart); }, [cart]);

  /* pengaturan toko dari tabel pengaturan. Nilainya menggantikan
      bawaan di kode hanya bila tabelnya terbaca dengan baik, jadi
      ongkir dan kawanannya selalu punya nilai yang sah. */
  useEffect(() => {
    let alive = true;
    ambilPengaturan().then((p) => { if (alive) setPengaturan(p); });
    return () => { alive = false; };
  }, []);

  /* GET katalog + transaksi dari Supabase (saat aplikasi dibuka) */
  useEffect(() => {
    if (!supabase) { setCatalogReady(true); return; }
    let alive = true;
    (async () => {
      try {
        const [prodRes, catRes, brandRes, ordRes, odRes, prRes, subRes, sdRes] = await Promise.all([
          supabase.from('products').select('id_product, nama_produk, deskripsi, aturan_dosis_pakai, aktif, categories(nama_kategori, gambar_default), brands(nama_brand), product_variants(id_variant, sku, nama_varian, harga, stok)').order('id_product'),
          supabase.from('categories').select('*').order('id_category'),
          supabase.from('brands').select('*').order('id_brand'),
          supabase.from('orders').select('*').order('id_order', { ascending: false }),
          supabase.from('order_details').select('*'),
          supabase.from('product_reviews').select('*').order('id_review'),
          supabase.from('auto_subscriptions').select('*'),
          supabase.from('subscription_details').select('*'),
        ]);
        if (!alive) return;
        const prods = !prodRes.error && prodRes.data
          ? prodRes.data.map(mapProduct).map((p) => ({ ...p, imgStorage: storageImg(p.id_product) }))
          : [];
        if (!prodRes.error && prodRes.data) setProducts(prods);
        if (!catRes.error && catRes.data) setCategories(catRes.data);
        if (!brandRes.error && brandRes.data) setBrands(brandRes.data);
        if (!ordRes.error && ordRes.data && !odRes.error && odRes.data) {
          const nameByVariant = {};
          (prodRes.data || []).forEach((row) => (row.product_variants || []).forEach((v) => { nameByVariant[v.id_variant] = row.nama_produk; }));
          setOrders(ordRes.data.map((o) => mapOrder(o, odRes.data.filter((d) => d.order_id === o.id_order), nameByVariant)));
        }
        if (!prRes.error && prRes.data) setProductReviews(prRes.data.map(mapProdReview));
        if (!subRes.error && subRes.data && !sdRes.error && sdRes.data) {
          const priceByVariant = new Map();
          (prodRes.data || []).forEach((row) => (row.product_variants || []).forEach((v) => priceByVariant.set(v.id_variant, Number(v.harga ?? 0))));
          setSubs({ auto_subscriptions: subRes.data, subscription_details: sdRes.data.map((d) => mapSubDetail(d, priceByVariant)) });
        }
      } catch {

        /* Supabase tidak terjangkau -> katalog kosong */
      }
      if (alive) setCatalogReady(true);
    })();
    return () => { alive = false; };
  }, []);

  /* wishlist milik user dari tabel wishlists (saat login) */
  useEffect(() => {
    if (!supabase || !user?.id_user) { setWish([]); return; }
    let alive = true;
    supabase.from('wishlists').select('product_id').eq('user_id', user.id_user)
      .then(({ data, error }) => { if (alive && !error && data) setWish(data.map((w) => w.product_id)); });
    return () => { alive = false; };

  /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [user?.id_user]);

  /* lookup & stok */
  const prod = (id) => products.find((p) => p.id === Number(id));
  const prodByVariant = (variantId) => products.find((p) => p.variant.id_variant === Number(variantId));
  const stockOf = (id) => prod(id)?.stock ?? 0;

  /* keranjang & wishlist */
  const cartCount = cart.reduce((a, c) => a + (c.qty || 0), 0);
  function addToCartQty(id, qty = 1, buyNow = false) {
    const p = prod(id);
    if (!p) return { ok: false, msg: 'Produk tidak ditemukan.' };
    if (p.aktif === false) return { ok: false, msg: 'Produk ini sedang nonaktif dan tidak bisa dibeli.' };
    const s = stockOf(id);
    if (s <= 0) return { ok: false, msg: 'Maaf, stok produk ini sudah habis.' };
    const existing = cart.find((c) => c.id === id);
    if (existing && !buyNow && existing.qty >= s) return { ok: false, msg: 'Jumlah di troli sudah mencapai batas stok yang tersedia.' };
    setCart((prev) => {
      const next = prev.map((c) => ({ ...c }));
      let item = next.find((c) => c.id === id);
      if (!item) { item = { id, qty: 0, checked: true }; next.push(item); }
      item.qty = Math.min(s, item.qty + qty);
      if (buyNow) next.forEach((c) => { c.checked = c.id === id; });
      return next;
    });
    return { ok: true, msg: 'Produk berhasil dimasukkan ke troli 🛒' };
  }
  function addToCart(id, buyNow = false) { return addToCartQty(id, 1, buyNow); }
  function toggleWish(id) {
    const ada = wish.includes(id);
    setWish((prev) => (ada ? prev.filter((w) => w !== id) : [...prev, id]));
    if (supabase && user) {
      if (ada) {
        supabase.from('wishlists').delete().eq('user_id', user.id_user).eq('product_id', id)
          .then(({ error }) => {
            if (error) {
              setWish((prev) => (prev.includes(id) ? prev : [...prev, id]));
              toast('Wishlist gagal diperbarui di database. Silakan coba lagi.');
            }
          });
      } else {
        supabase.from('wishlists').insert({ user_id: user.id_user, product_id: id })
          .then(({ error }) => {
            if (error && error.code !== '23505') {
              setWish((prev) => prev.filter((w) => w !== id));
              toast('Wishlist gagal diperbarui di database. Silakan coba lagi.');
            }
          });
      }
    }
    return ada ? 'Produk berhasil dihapus dari wishlist.' : 'Produk berhasil ditambahkan ke wishlist ❤️';
  }

  /* Voucher dibaca dari tabel vouchers yang dikelola admin lewat
      SQL. Kode yang diketik pengguna dicocokkan dengan kode
      tersimpan yang selalu ditulis huruf besar. Voucher hanya
      berlaku bila statusnya aktif, waktu pemakaian berada di
      dalam masa berlakunya, dan subtotal mencapai minimal
      belanja yang disyaratkan. Voucher yang ditandai sekali pakai
      per pengguna ditolak bila akun ini sudah pernah memakainya
      pada pesanan yang statusnya bukan dibatalkan. */
  async function ambilVoucher(kodeMentah, subtotal) {
    const kosong = { voucher: null, sudahDipakai: false };
    const kode = String(kodeMentah || '').trim().toUpperCase();
    if (!kode || !supabase) return kosong;
    const { data: v } = await supabase.from('vouchers').select('*').eq('kode', kode).single();
    if (!v || !v.aktif) return kosong;
    const kini = new Date();
    if (v.berlaku_mulai && new Date(v.berlaku_mulai) > kini) return kosong;
    if (v.berlaku_sampai && new Date(v.berlaku_sampai) < kini) return kosong;
    if (subtotal < Number(v.minimal_belanja || 0)) return kosong;
    if (v.sekali_per_pengguna && user) {
      const { data: pernah } = await supabase.from('orders').select('id_order')
        .eq('user_id', user.id_user).eq('voucher_id', v.id_voucher)
        .neq('status_order', 'dibatalkan');
      if (pernah && pernah.length) return { voucher: null, sudahDipakai: true };
    }
    return { voucher: v, sudahDipakai: false };
  }

  /* Potongan harga dari satu baris voucher. Hasil hitungan persen
      dibulatkan ke bawah. Sesudah itu potongan dibatasi oleh
      maksimal_diskon bila kolom itu terisi. */
  function hitungDiskon(v, subtotal) {
    let disc = Math.floor(subtotal * Number(v.persen_diskon) / 100);
    if (v.maksimal_diskon != null) disc = Math.min(disc, Number(v.maksimal_diskon));
    return disc;
  }

  /* checkout -> orders + order_details
      orders.user_id adalah FK NOT NULL, jadi checkout wajib login. */
  async function checkout({ buyer, pay, voucher }) {
    if (!supabase) return { ok: false, msg: 'Database belum tersambung.' };
    if (!user) return { ok: false, msg: 'Kamu belum masuk. Silakan masuk dulu untuk melanjutkan checkout.' };
    const sel = cart.filter((c) => c.checked && stockOf(c.id) > 0);
    if (!sel.length) return { ok: false, msg: 'Tidak ada item yang dipilih.' };
    const short = sel.find((c) => c.qty > stockOf(c.id));
    if (short) return { ok: false, msg: `Stok ${prod(short.id).nama_produk} tidak cukup.` };
    const sub = sel.reduce((a, c) => a + prod(c.id).price * c.qty, 0);
    const ship = sub === 0 || sub >= pengaturan.gratisOngkirMin ? 0 : pengaturan.ongkir;
    let disc = 0;
    let voucherId = null;
    let voucherDitolak = false;
    if (voucher) {
      const hasil = await ambilVoucher(voucher, sub);
      if (hasil.sudahDipakai) {
        voucherDitolak = true;
        toast('Voucher ini sudah pernah dipakai oleh akun kamu. Setiap akun hanya bisa memakai voucher ini satu kali.');
      } else if (hasil.voucher) {
        disc = hitungDiskon(hasil.voucher, sub);
        voucherId = hasil.voucher.id_voucher;
      }
    }
    const total = sub + ship - disc;
    const details = sel.map((c) => ({
      id_variant: prod(c.id).variant.id_variant,
      nama_produk: prod(c.id).nama_produk,
      jumlah: c.qty,
      harga_satuan: prod(c.id).price,
      subtotal: prod(c.id).price * c.qty,
    }));
    const { data: ord, error } = await supabase.from('orders')
      .insert({
        user_id: user.id_user, total_harga: total, status_order: 'menunggu_pembayaran',
        nama_penerima: buyer?.nama_lengkap || null, no_hp_penerima: buyer?.no_hp || null,
        alamat_pengiriman: buyer?.alamat || null, metode_pembayaran: pay || null,
        ongkir: ship, diskon: disc, voucher_id: voucherId,
      })
      .select().single();
    if (error || !ord) return { ok: false, msg: 'Pesanan gagal disimpan ke database. Silakan coba lagi.' };
    const { error: detErr } = await supabase.from('order_details')
      .insert(details.map((d) => ({ order_id: ord.id_order, variant_id: d.id_variant, jumlah: d.jumlah, harga_satuan: d.harga_satuan, subtotal: d.subtotal })));
    if (detErr) return { ok: false, msg: 'Detail pesanan gagal disimpan ke database. Silakan coba lagi.' };
    for (const d of details) {
      const p = products.find((x) => x.variant.id_variant === d.id_variant);
      const sisa = Math.max(0, (p?.variant.stok ?? d.jumlah) - d.jumlah);
      await supabase.from('product_variants').update({ stok: sisa }).eq('id_variant', d.id_variant);
    }
    setProducts((prev) => prev.map((p) => {
      const d = details.find((x) => x.id_variant === p.variant.id_variant);
      if (!d) return p;
      const stokBaru = Math.max(0, p.variant.stok - d.jumlah);
      return { ...p, stock: stokBaru, variant: { ...p.variant, stok: stokBaru } };
    }));
    const order = {
      id_order: ord.id_order, user_id: user.id_user, subscription_id: null,
      tanggal_order: ord.tanggal_order || new Date().toISOString(),
      total_harga: total, status_order: 'menunggu_pembayaran',
      details, buyer, pay, ongkir: ship, diskon: disc, subtotal: sub,
      voucher_id: voucherId,
    };
    setOrders((prev) => [order, ...prev]);
    setCart((prev) => prev.filter((c) => !sel.includes(c)));
    return { ok: true, order, voucherDitolak };
  }
  async function payOrder(id_order) {
    if (!supabase) { toast('Database belum tersambung.'); return; }
    const { error } = await supabase.from('orders').update({ status_order: 'diproses' }).eq('id_order', id_order);
    if (error) { toast('Status pesanan gagal diperbarui di database. Silakan coba lagi.'); return; }
    setOrders((prev) => prev.map((o) => o.id_order === id_order ? { ...o, status_order: 'diproses' } : o));
  }
  async function cancelOrder(id_order) {
    const o = orders.find((x) => x.id_order === id_order);
    if (!o || o.status_order !== 'menunggu_pembayaran' || !supabase) return;
    const { error } = await supabase.from('orders').update({ status_order: 'dibatalkan' }).eq('id_order', id_order);
    if (error) { toast('Pesanan gagal dibatalkan di database. Silakan coba lagi.'); return; }
    for (const d of o.details) {
      const p = products.find((x) => x.variant.id_variant === d.id_variant);
      const sisa = (p?.variant.stok ?? 0) + d.jumlah;
      await supabase.from('product_variants').update({ stok: sisa }).eq('id_variant', d.id_variant);
    }
    setProducts((prev) => prev.map((p) => {
      const d = o.details.find((x) => x.id_variant === p.variant.id_variant);
      if (!d) return p;
      const stokBaru = p.variant.stok + d.jumlah;
      return { ...p, stock: stokBaru, variant: { ...p.variant, stok: stokBaru } };
    }));
    setOrders((prev) => prev.map((x) => x.id_order === id_order ? { ...x, status_order: 'dibatalkan' } : x));
  }

  /* ulasan produk -> product_reviews */
  async function addProductReview(r) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const { data: row, error } = await supabase.from('product_reviews').insert({
      user_id: r.user_id, product_id: r.product_id, rating: r.rating,
      ulasan: r.ulasan,
    }).select().single();
    if (error || !row) { toast('Ulasan gagal disimpan ke database. Silakan coba lagi.'); return null; }
    const mapped = mapProdReview(row);
    setProductReviews((prev) => [...prev, mapped]);
    return mapped;
  }

  /* langganan -> auto_subscriptions + subscription_details
      user_id & pet_id adalah FK NOT NULL: langganan hanya bisa dibuat
      bila user login dan punya hewan. */
  async function addSubscription({ product, jumlah, frekuensi, nextDate }) {
    if (!supabase) return { ok: false, msg: 'Database belum tersambung.' };
    if (!user) return { ok: false, msg: 'Kamu belum masuk. Silakan masuk dulu untuk membuat langganan.' };
    if (!myPets.length) return { ok: false, msg: 'Kamu belum memiliki hewan terdaftar. Tambahkan hewan terlebih dahulu di halaman Akun untuk membuat langganan.' };
    const { data: sub, error } = await supabase.from('auto_subscriptions').insert({
      user_id: user.id_user, pet_id: myPets[0].id_pet,
      status_langganan: 'aktif', frekuensi_pengiriman: frekuensi,
      next_delivery_date: nextDate,
    }).select().single();
    if (error || !sub) return { ok: false, msg: 'Langganan gagal disimpan ke database. Silakan coba lagi.' };
    const { data: det } = await supabase.from('subscription_details').insert({
      subscription_id: sub.id_subscription, variant_id: product.variant.id_variant,
      jumlah,
    }).select().single();
    setSubs((prev) => ({
      auto_subscriptions: [...prev.auto_subscriptions, sub],
      subscription_details: [...prev.subscription_details, ...(det ? [mapSubDetail(det, new Map([[product.variant.id_variant, product.price]]))] : [])],
    }));
    return { ok: true };
  }

  /* panel admin: data master katalog */

  /* Gambar default kategori sifatnya opsional. Bila admin memilih
      file gambar, urutannya: buat baris kategori, unggah gambar ke
      bucket "placeholder" (path kategori/<id>.jpg), lalu catat path
      itu ke categories.gambar_default. Tanpa file gambar, kategori
      tetap disimpan dan gambar_default tetap kosong; produk di
      kategori itu lalu memakai emoji umum dari kode aplikasi
      sebagai cadangan terakhir (lihat mapProduct di utils). */
  async function addCategory(nama_kategori, file) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const { data: row, error } = await supabase.from('categories')
      .insert({ nama_kategori }).select().single();
    if (error || !row) { toast('Kategori gagal disimpan ke database. Silakan coba lagi.'); return null; }
    if (!file) {
      setCategories((prev) => [...prev, row]);
      return row;
    }
    const path = `kategori/${row.id_category}.jpg`;
    const { error: upErr } = await supabase.storage.from('placeholder')
      .upload(path, file, { upsert: true, contentType: file.type || 'image/jpeg' });
    if (upErr) {
      setCategories((prev) => [...prev, row]);
      toast('Kategori berhasil disimpan, tetapi gambar default gagal diunggah. Hapus kategori ini lalu coba lagi.');
      return null;
    }
    const { error: updErr } = await supabase.from('categories')
      .update({ gambar_default: path }).eq('id_category', row.id_category);
    if (updErr) {
      setCategories((prev) => [...prev, row]);
      toast('Gambar berhasil diunggah, tetapi gagal dicatat ke kategori. Hapus kategori ini lalu coba lagi.');
      return null;
    }
    const lengkap = { ...row, gambar_default: path };
    setCategories((prev) => [...prev, lengkap]);
    return lengkap;
  }
  async function deleteCategory(id) {
    if (!supabase) return;
    const { error } = await supabase.from('categories').delete().eq('id_category', id);
    if (error) { toast('Kategori gagal dihapus. Kategori ini mungkin masih dipakai oleh produk.'); return; }
    setCategories((prev) => prev.filter((c) => c.id_category !== id));
  }
  async function addBrand(nama_brand) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }
    const { data: row, error } = await supabase.from('brands').insert({ nama_brand }).select().single();
    if (error || !row) { toast('Brand gagal disimpan ke database. Silakan coba lagi.'); return null; }
    setBrands((prev) => [...prev, row]);
    return row;
  }
  async function deleteBrand(id) {
    if (!supabase) return;
    const { error } = await supabase.from('brands').delete().eq('id_brand', id);
    if (error) { toast('Brand gagal dihapus. Brand ini mungkin masih dipakai oleh produk.'); return; }
    setBrands((prev) => prev.filter((b) => b.id_brand !== id));
  }
  async function addProduct(data) {
    if (!supabase) { toast('Database belum tersambung.'); return null; }

    /* products.category_id & brand_id NOT NULL di Tabel.sql */
    if (!data.category_id || !data.brand_id) { toast('Kategori dan brand wajib dipilih terlebih dahulu.'); return null; }
    const kat = categories.find((c) => c.id_category === Number(data.category_id));
    const brd = brands.find((b) => b.id_brand === Number(data.brand_id));
    const { data: prow, error } = await supabase.from('products').insert({
      nama_produk: data.nama_produk, category_id: data.category_id || null,
      brand_id: data.brand_id || null, deskripsi: data.deskripsi || null,
      aturan_dosis_pakai: data.aturan_dosis_pakai || null,
    }).select().single();
    if (error || !prow) { toast('Produk gagal disimpan ke database. Silakan coba lagi.'); return null; }
    const { data: vrow, error: vErr } = await supabase.from('product_variants').insert({
      product_id: prow.id_product, sku: data.sku || null,
      nama_varian: data.nama_varian || 'Standard', harga: data.harga, stok: data.stok,
    }).select().single();
    if (vErr || !vrow) { toast('Produk berhasil disimpan, tetapi varian produk gagal disimpan.'); return null; }
    const mapped = mapProduct({
      ...prow,
      categories: kat ? { nama_kategori: kat.nama_kategori, gambar_default: kat.gambar_default ?? null } : null,
      brands: brd ? { nama_brand: brd.nama_brand } : null,
      product_variants: [vrow],
    });
    mapped.imgStorage = storageImg(mapped.id_product);

    /* Foto produk sifatnya opsional. Bila admin memilih file foto,
        file itu diunggah ke bucket "produk" dengan nama
        <id_product>.jpg, mengikuti cara foto produk memang disimpan
        selama ini, jadi ProdImg langsung menemukannya tanpa
        perubahan di sisi tampilan. Bila unggahannya gagal, produk
        tetap tersimpan dan kegagalannya disampaikan apa adanya. */
    if (data.foto) {
      const { error: upErr } = await supabase.storage.from('produk')
        .upload(`${prow.id_product}.jpg`, data.foto, { upsert: true, contentType: data.foto.type || 'image/jpeg' });
      if (upErr) {
        setProducts((prev) => [...prev, mapped]);
        toast('Produk berhasil disimpan, tetapi foto produk gagal diunggah. Hapus produk ini lalu coba lagi.');
        return null;
      }
    }
    setProducts((prev) => [...prev, mapped]);
    return mapped;
  }
  /* Mengaktifkan atau menonaktifkan produk. Produk nonaktif
      hilang dari katalog dan tidak bisa dibeli, tetapi baris
      datanya tetap tersimpan di database. */
  async function setProductAktif(id, aktif) {
    if (!supabase) return;
    const { error } = await supabase.from('products').update({ aktif }).eq('id_product', id);
    if (error) {
      toast(aktif
        ? 'Produk gagal diaktifkan kembali. Silakan coba lagi.'
        : 'Produk gagal dinonaktifkan. Silakan coba lagi.');
      return;
    }
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, aktif } : p)));
  }

  /* Menghapus produk secara permanen. Bila database menolak
      karena produk sudah mempunyai riwayat transaksi (kode
      kesalahan foreign key 23503), admin diberi penjelasan dan
      ditawari menonaktifkan produknya sebagai gantinya, karena
      mencoba menghapus ulang tidak akan pernah berhasil selama
      riwayat itu masih ada. */
  async function deleteProduct(id) {
    if (!supabase) return;
    const { error } = await supabase.from('products').delete().eq('id_product', id);
    if (error) {
      if (error.code === '23503') {
        const nama = prod(id)?.nama_produk || 'Produk ini';
        const mauNonaktif = window.confirm(
          `${nama} tidak bisa dihapus permanen karena sudah mempunyai riwayat transaksi. `
          + 'Produk yang mempunyai riwayat harus tetap tersimpan supaya data pesanan dan langganan tidak rusak. '
          + 'Nonaktifkan produk ini supaya hilang dari katalog dan tidak bisa dibeli lagi?');
        if (mauNonaktif) await setProductAktif(id, false);
        return;
      }
      toast('Produk gagal dihapus dari database. Silakan coba lagi.');
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.id !== id));
    setWish((prev) => prev.filter((w) => w !== id));
  }

  const value = {
    PRODUCTS: products, categories, brands, catalogReady, pengaturan,
    prod, prodByVariant, stockOf,
    cart, cartCount, addToCart, addToCartQty, setCart,
    wish, toggleWish, setWish,
    orders, checkout, payOrder, cancelOrder,
    checkVoucher: ambilVoucher, voucherDiscount: hitungDiskon,
    productReviews, addProductReview,
    subs, addSubscription,
    addProduct, deleteProduct, setProductAktif, addCategory, deleteCategory, addBrand, deleteBrand,
  };
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
