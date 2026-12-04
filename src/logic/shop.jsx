import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from './auth.jsx';
import { usePets } from './pets.jsx';
import { useToast } from './toast.jsx';
import {
  FREE_SHIP_MIN, SHIP_FEE, VOUCHERS, load, save,
  mapProduct, mapOrder, mapProdReview, mapSubDetail,
} from './utils.js';

/* =====================================================================
   SHOP — katalog produk (products + product_variants + categories +
   brands), troli & wishlist, checkout (orders + order_details),
   ulasan produk (product_reviews), dan langganan
   (auto_subscriptions + subscription_details).
   Semua data dari Supabase; troli saja yang disimpan di localStorage
   (isi keranjang memang urusan browser, bukan data dummy).
   CRUD produk/kategori/brand untuk panel admin juga tinggal di sini
   karena datanya milik katalog.
   ===================================================================== */
const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

const CART_KEY = 'pawcare_cart_v5'; // v5: mulai dari troli kosong (v4 menyimpan sisa troli uji versi lama)

/* URL gambar produk di Supabase Storage: bucket "produk", nama file
   = id produk + ".jpg" (1.jpg, 2.jpg, ...). getPublicUrl hanya
   menyusun alamat, tidak memeriksa file ada — kalau gambarnya belum
   diunggah, komponen ProdImg jatuh ke foto lokal lalu emoji. */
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
  const { user } = useAuth();
  const { myPets } = usePets();
  const toast = useToast();

  useEffect(() => { save(CART_KEY, cart); }, [cart]);

  /* ----- GET katalog + transaksi dari Supabase (saat aplikasi dibuka) ----- */
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    (async () => {
      try {
        const [prodRes, catRes, brandRes, ordRes, odRes, prRes, subRes, sdRes] = await Promise.all([
          supabase.from('products').select('id_product, nama_produk, deskripsi, aturan_dosis_pakai, categories(nama_kategori), brands(nama_brand),product_variants(id_variant, sku, nama_varian, harga, stok, tanggal_kadaluarsa, berat_gram)').order('id_product'),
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
      } catch { /* Supabase tidak terjangkau -> katalog kosong */ }
    })();
    return () => { alive = false; };
  }, []);

  /* ----- wishlist milik user dari tabel wishlists (saat login) ----- */
  useEffect(() => {
    if (!supabase || !user?.id_user) { setWish([]); return; }
    let alive = true;
    supabase.from('wishlists').select('product_id').eq('user_id', user.id_user)
      .then(({ data, error }) => { if (alive && !error && data) setWish(data.map((w) => w.product_id)); });
    return () => { alive = false; };
  }, [user?.id_user]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ----- lookup & stok ----- */
  const prod = (id) => products.find((p) => p.id === Number(id));
  const prodByVariant = (variantId) => products.find((p) => p.variant.id_variant === Number(variantId));
  const stockOf = (id) => prod(id)?.stock ?? 0;

  /* ----- keranjang & wishlist ----- */
  const cartCount = cart.reduce((a, c) => a + (c.qty || 0), 0);
  function addToCartQty(id, qty = 1, buyNow = false) {
    const p = prod(id);
    if (!p) return { ok: false, msg: 'Produk tidak ditemukan' };
    const s = stockOf(id);
    if (s <= 0) return { ok: false, msg: 'Maaf, stok habis' };
    const existing = cart.find((c) => c.id === id);
    if (existing && !buyNow && existing.qty >= s) return { ok: false, msg: 'Jumlah sudah mencapai stok' };
    setCart((prev) => {
      const next = prev.map((c) => ({ ...c }));
      let item = next.find((c) => c.id === id);
      if (!item) { item = { id, qty: 0, checked: true }; next.push(item); }
      item.qty = Math.min(s, item.qty + qty);
      if (buyNow) next.forEach((c) => { c.checked = c.id === id; });
      return next;
    });
    return { ok: true, msg: 'Masuk ke troli 🛒' };
  }
  function addToCart(id, buyNow = false) { return addToCartQty(id, 1, buyNow); }
  function toggleWish(id) {
    const ada = wish.includes(id);
    if (ada) setWish(wish.filter((w) => w !== id));
    else setWish([...wish, id]);
    if (supabase && user) {
      if (ada) supabase.from('wishlists').delete().eq('user_id', user.id_user).eq('product_id', id).then(() => { });
      else supabase.from('wishlists').insert({ user_id: user.id_user, product_id: id }).then(() => { });
    }
    return ada ? 'Dihapus dari wishlist' : 'Ditambahkan ke wishlist ❤️';
  }

  /* ----- checkout -> orders + order_details -----
     orders.user_id adalah FK NOT NULL, jadi checkout wajib login. */
  async function checkout({ buyer, pay, voucher }) {
    if (!supabase) return { ok: false, msg: 'Database belum tersambung.' };
    if (!user) return { ok: false, msg: 'Masuk dulu untuk checkout (pesanan tersimpan ke database).' };
    const sel = cart.filter((c) => c.checked && stockOf(c.id) > 0);
    if (!sel.length) return { ok: false, msg: 'Tidak ada item yang dipilih.' };
    const short = sel.find((c) => c.qty > stockOf(c.id));
    if (short) return { ok: false, msg: `Stok ${prod(short.id).nama_produk} tidak cukup.` };
    const sub = sel.reduce((a, c) => a + prod(c.id).price * c.qty, 0);
    const ship = sub === 0 || sub >= FREE_SHIP_MIN ? 0 : SHIP_FEE;
    const disc = voucher && VOUCHERS[voucher] ? Math.floor(sub * VOUCHERS[voucher]) : 0;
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
        user_id: user.id_user, subscription_id: null,
        total_harga: total, status_order: 'menunggu_pembayaran',
      })
      .select().single();
    if (error || !ord) return { ok: false, msg: 'Gagal menyimpan pesanan ke database.' };
    const { error: detErr } = await supabase.from('order_details')
      .insert(details.map((d) => ({ order_id: ord.id_order, variant_id: d.id_variant, jumlah: d.jumlah, harga_satuan: d.harga_satuan, subtotal: d.subtotal })));
    if (detErr) return { ok: false, msg: 'Gagal menyimpan detail pesanan ke database.' };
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
    };
    setOrders((prev) => [order, ...prev]);
    setCart((prev) => prev.filter((c) => !sel.includes(c)));
    return { ok: true, order };
  }
  async function payOrder(id_order) {
    if (!supabase) { toast('Database belum tersambung'); return; }
    const { error } = await supabase.from('orders').update({ status_order: 'diproses' }).eq('id_order', id_order);
    if (error) { toast('Gagal memperbarui status di database'); return; }
    setOrders((prev) => prev.map((o) => o.id_order === id_order ? { ...o, status_order: 'diproses' } : o));
  }
  async function cancelOrder(id_order) {
    const o = orders.find((x) => x.id_order === id_order);
    if (!o || o.status_order !== 'menunggu_pembayaran' || !supabase) return;
    const { error } = await supabase.from('orders').update({ status_order: 'dibatalkan' }).eq('id_order', id_order);
    if (error) { toast('Gagal membatalkan pesanan di database'); return; }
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

  /* ----- ulasan produk -> product_reviews ----- */
  async function addProductReview(r) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const { data: row, error } = await supabase.from('product_reviews').insert({
      user_id: r.user_id, product_id: r.product_id, rating: r.rating,
      ulasan: r.ulasan,
    }).select().single();
    if (error || !row) { toast('Gagal menyimpan ulasan ke database'); return null; }
    const mapped = mapProdReview(row);
    setProductReviews((prev) => [...prev, mapped]);
    return mapped;
  }

  /* ----- langganan -> auto_subscriptions + subscription_details -----
     user_id & pet_id adalah FK NOT NULL: langganan hanya bisa dibuat
     bila user login dan punya hewan. */
  async function addSubscription({ product, jumlah, frekuensi, nextDate, petId }) {
    if (!supabase) return { ok: false, msg: 'Database belum tersambung.' };
    if (!user) return { ok: false, msg: 'Login dulu untuk membuat langganan.' };
    if (!myPets.length) return { ok: false, msg: 'Tambahkan hewan dulu di halaman Akun untuk membuat langganan.' };
    const { data: sub, error } = await supabase.from('auto_subscriptions').insert({
      user_id: user.id_user, pet_id: Number(petId) || myPets[0].id_pet,
      status_langganan: 'aktif', frekuensi_pengiriman: frekuensi,
      next_delivery_date: nextDate,
    }).select().single();
    if (error || !sub) return { ok: false, msg: 'Gagal menyimpan langganan ke database.' };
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

  /* ----- panel admin: data master katalog ----- */
  async function addCategory(nama_kategori) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const { data: row, error } = await supabase.from('categories').insert({ nama_kategori }).select().single();
    if (error || !row) { toast('Gagal menyimpan kategori ke database'); return null; }
    setCategories((prev) => [...prev, row]);
    return row;
  }
  async function deleteCategory(id) {
    if (!supabase) return;
    const { error } = await supabase.from('categories').delete().eq('id_category', id);
    if (error) { toast('Kategori masih dipakai produk / gagal dihapus'); return; }
    setCategories((prev) => prev.filter((c) => c.id_category !== id));
  }
  async function addBrand(nama_brand) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const { data: row, error } = await supabase.from('brands').insert({ nama_brand }).select().single();
    if (error || !row) { toast('Gagal menyimpan brand ke database'); return null; }
    setBrands((prev) => [...prev, row]);
    return row;
  }
  async function deleteBrand(id) {
    if (!supabase) return;
    const { error } = await supabase.from('brands').delete().eq('id_brand', id);
    if (error) { toast('Brand masih dipakai produk / gagal dihapus'); return; }
    setBrands((prev) => prev.filter((b) => b.id_brand !== id));
  }
  async function addProduct(data) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    /* products.category_id & brand_id NOT NULL di Tabel.sql */
    if (!data.category_id || !data.brand_id) { toast('Kategori dan brand wajib dipilih'); return null; }
    if (!data.sku || !String(data.sku).trim()) { toast('SKU wajib diisi (unik)'); return null; }
    const kat = categories.find((c) => c.id_category === Number(data.category_id));
    const brd = brands.find((b) => b.id_brand === Number(data.brand_id));
    const { data: prow, error } = await supabase.from('products').insert({
      nama_produk: data.nama_produk, category_id: data.category_id || null,
      brand_id: data.brand_id || null, deskripsi: data.deskripsi || null,
      aturan_dosis_pakai: data.aturan_dosis_pakai || null,
    }).select().single();
    if (error || !prow) { toast('Gagal menyimpan produk ke database'); return null; }
    const { data: vrow, error: vErr } = await supabase.from('product_variants').insert({
      product_id: prow.id_product, sku: String(data.sku).trim(),
      nama_varian: data.nama_varian || 'Standard', harga: data.harga, stok: data.stok,       
      tanggal_kadaluarsa: data.tanggal_kadaluarsa || null,
      berat_gram: data.berat_gram ?? null,
    }).select().single();
    if (vErr || !vrow) { toast('Produk tersimpan, tapi variannya gagal'); return null; }
    const mapped = mapProduct({
      ...prow,
      categories: kat ? { nama_kategori: kat.nama_kategori } : null,
      brands: brd ? { nama_brand: brd.nama_brand } : null,
      product_variants: [vrow],
    });
    mapped.imgStorage = storageImg(mapped.id_product);
    setProducts((prev) => [...prev, mapped]);
    return mapped;
  }
  async function deleteProduct(id) {
    if (!supabase) return;
    const { error } = await supabase.from('products').delete().eq('id_product', id);
    if (error) { toast('Gagal menghapus produk di database'); return; }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.id !== id));
    setWish((prev) => prev.filter((w) => w !== id));
  }

  const value = {
    PRODUCTS: products, categories, brands,
    prod, prodByVariant, stockOf,
    cart, cartCount, addToCart, addToCartQty, setCart,
    wish, toggleWish, setWish,
    orders, checkout, payOrder, cancelOrder,
    productReviews, addProductReview,
    subs, addSubscription,
    addProduct, deleteProduct, addCategory, deleteCategory, addBrand, deleteBrand,
  };
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
