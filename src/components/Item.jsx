import './css/HomeStyle.css'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import LoadingCat from './LoadingCat.jsx'
import ProdImg from './ProdImg'
import NotFound from './404.jsx'
import { useShop } from '../logic/shop.jsx'
import { useAuth } from '../logic/auth.jsx'
import { useToast } from '../logic/toast.jsx'
import { rp } from '../logic/utils.js'
import ProdukReviewForm from './Form/ProdukReviewForm.jsx'

/* Detail produk + ulasan produk (tabel product_reviews:
  product_id, user_id, rating, ulasan, tanggal_ulasan) */
function Item() {
  const { id } = useParams();
  const shop = useShop();
  const auth = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const p = shop.prod(id);
  const [qty, setQty] = useState(1);

  if (!p && !shop.catalogReady) {
    return (
      <div className="bg-page text-ink font-body ContentWrapper">
        <LoadingCat />
        <BannerTop />
        <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 pb-16">
          <p className="text-muted" role="status">Memuat…</p>
        </main>
        <BannerBottom />
      </div>
    );
  }
  if (!p) return <NotFound />;

  const s = shop.stockOf(p.id);
  const sold = s <= 0;
  const liked = shop.wish.includes(p.id);
  const reviews = shop.productReviews.filter((r) => r.product_id === p.id);
  const rata = reviews.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : null;

  function tambahKeTroli(buyNow = false) {
    const r = shop.addToCartQty(p.id, qty, buyNow);
    if (!r.ok) return toast(r.msg);
    if (buyNow) navigate('/troli');
    else toast('Produk berhasil dimasukkan ke troli 🛒');
  }

  return (
    <div className="bg-page text-ink font-body ContentWrapper">
      <BannerTop />
      <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 pb-16">
        <Link to="/#produk" className="back-link text-sm">← Kembali ke produk</Link>

        <div className="mt-5 grid md:grid-cols-[2fr_3fr] gap-6 items-start">
          <div className="thumb relative" style={{ background: `var(--tint-${(p.id % 6) + 1})`}}>
            <ProdImg p={p} className="w-full h-full object-contain" />
            <button type="button" aria-pressed={String(liked)} aria-label="Wishlist"
              onClick={() => toast(shop.toggleWish(p.id))}
              className="absolute top-2 right-2 w-10 h-10 rounded-full bg-white/90 border-[1.5px] border-line text-lg cursor-pointer">{liked ? '❤️' : '🤍'}</button>
          </div>

          <div className="card p-5 sm:p-6">
            <span className="tag">{p.cats.join(' · ')}</span>
            <h1 className="font-display text-3xl font-bold mt-2">{p.nama_produk}</h1>
            <p className="mt-1 text-sm text-muted">{p.nama_brand} · {p.nama_kategori}</p>
            {rata && <p className="mt-2"><span className="font-extrabold text-[#E39A1F]">★ {rata}</span> <span className="text-sm text-muted">({reviews.length} ulasan)</span></p>}
            <p className="mt-3 font-display text-3xl font-bold text-brand-strong">{rp(p.price)}</p>
            <p className={`text-sm font-semibold mt-1 ${s <= 5 ? 'text-brand-strong' : 'text-muted'}`}>
              {sold ? 'Stok habis' : s <= 5 ? `Sisa ${s} lagi!` : `Stok: ${s}`}
            </p>

            <p className="mt-4">{p.deskripsi}</p>
            {p.aturan_dosis_pakai && <p className="mt-2 text-sm text-muted">Aturan pakai: {p.aturan_dosis_pakai}</p>}
            <p className="mt-2 text-sm text-muted">Varian: {p.variant.nama_varian} · SKU: {p.variant.sku}</p>

            <div className="mt-5 flex items-center gap-3">
              <span className="field-label" style={{ margin: 0 }}>Jumlah</span>
              <div className="qty" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                <button type="button" aria-label="Kurangi" disabled={qty <= 1}
                  onClick={() => setQty(qty - 1)}
                  className="w-10 h-10 rounded-full border-[1.5px] border-brand-strong text-brand-strong text-xl font-bold cursor-pointer disabled:opacity-40">−</button>
                <span className="font-bold">{qty}</span>
                <button type="button" aria-label="Tambah" disabled={qty >= s}
                  onClick={() => setQty(qty + 1)}
                  className="w-10 h-10 rounded-full border-[1.5px] border-brand-strong text-brand-strong text-xl font-bold cursor-pointer disabled:opacity-40">+</button>
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button type="button" disabled={sold} onClick={() => tambahKeTroli(false)}
                className="flex-1 px-6 py-3 rounded-full font-bold border-[1.5px] border-brand-strong text-brand-strong cursor-pointer disabled:opacity-40">+ Troli</button>
              <button type="button" disabled={sold} onClick={() => tambahKeTroli(true)}
                className="flex-1 px-6 py-3 rounded-full font-bold bg-brand text-on-brand cursor-pointer disabled:opacity-40">{sold ? 'Habis' : 'Beli sekarang'}</button>
            </div>
          </div>
        </div>

        <section className="mt-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">Ulasan produk</h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {reviews.length ? reviews.map((r) => (
              <article key={r.id_review} className="card review">
                <div className="stars" aria-label={`Rating ${r.rating} dari 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                <p className="mt-2">{r.ulasan}</p>
                <p className="mt-3 text-sm text-muted">{auth.userById(r.user_id)?.nama_lengkap || 'Tamu'} · {r.tanggal_ulasan}</p>
              </article>
            )) : <p className="text-muted">Belum ada ulasan untuk produk ini.</p>}
          </div>

<ProdukReviewForm product={p} />
        </section>
      </main>
      <BannerBottom />
    </div>
  )
}
export default Item
