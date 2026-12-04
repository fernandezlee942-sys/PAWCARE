import './css/HomeStyle.css'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import ProdImg from './ProdImg'
import NotFound from './404.jsx'
import { useShop } from '../logic/shop.jsx'
import { useAuth } from '../logic/auth.jsx'
import { useToast } from '../logic/toast.jsx'
import { rp, tanggalLokal } from '../logic/utils.js'

// Detail produk + ulasan produk (tabel product_reviews:
// product_id, user_id, rating, ulasan, tanggal_ulasan)
function Item() {
    const { id } = useParams();
    const shop = useShop();
    const auth = useAuth();
    const toast = useToast();
    const navigate = useNavigate();
    const p = shop.prod(id);
    const [qty, setQty] = useState(1);
    const [rating, setRating] = useState('5');
    const [ulasan, setUlasan] = useState('');
    const [error, setError] = useState('');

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
        else toast('Masuk ke troli 🛒');
    }

    async function kirimUlasan(e) {
        e.preventDefault();
        if (!auth.user) return setError('Masuk dulu untuk menulis ulasan.');
        if (ulasan.trim().length < 5) return setError('Tulis ulasan minimal 5 karakter.');
        const r = await shop.addProductReview({
            product_id: p.id, user_id: auth.user.id_user,
            rating: Number(rating), ulasan: ulasan.trim(), tanggal_ulasan: tanggalLokal(),
        });
        if (!r) return setError('Gagal menyimpan ulasan. Coba lagi.');
        setUlasan(''); setError('');
        toast('Ulasan terkirim');
    }

    return (
        <div className="bg-page text-ink font-body ContentWrapper">
            <BannerTop />
            <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 pb-16">
                <Link to="/#produk" className="back-link text-sm">← Kembali ke produk</Link>

                <div className="mt-5 grid md:grid-cols-2 gap-6 items-start">
                    <div className="thumb relative" style={{ background: `var(--tint-${(p.id % 6) + 1})`, minHeight: '280px' }}>
                        <ProdImg p={p} className="w-full h-full object-cover" />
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
                        <p className="mt-2 text-sm text-muted">Varian: {p.variant.nama_varian} · SKU: {p.variant.sku}
                            {p.variant.berat_gram ? ` · ${p.variant.berat_gram} gram` : ''}
                            {p.variant.tanggal_kadaluarsa ? ` · Kadaluarsa: ${p.variant.tanggal_kadaluarsa}` : ''}</p>
                            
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

                    <form className="card form-card mt-6 max-w-xl p-5 sm:p-6" noValidate onSubmit={kirimUlasan}>
                        <h3 className="font-display text-xl font-semibold">Tulis ulasan</h3>
                        {!auth.user && <p className="mt-1 text-sm text-muted">Masuk dulu untuk menulis ulasan. <Link to="/account" className="back-link">Masuk / daftar</Link></p>}
                        <div className="field">
                            <label htmlFor="it-rating" className="field-label">Rating</label>
                            <select id="it-rating" className="search-input w-full px-4 py-2.5 rounded-2xl" value={rating} onChange={(e) => setRating(e.target.value)}>
                                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} bintang</option>)}
                            </select>
                        </div>
                        <div className="field">
                            <label htmlFor="it-ulasan" className="field-label">Ulasan</label>
                            <textarea id="it-ulasan" rows="3" maxLength="300" className="search-input w-full px-4 py-2.5 rounded-2xl"
                                value={ulasan} aria-invalid={error ? 'true' : undefined}
                                onChange={(e) => { setUlasan(e.target.value); setError(''); }}></textarea>
                            <p className="pesan-error min-h-5 text-sm text-brand-strong">{error}</p>
                        </div>
                        <button type="submit" className="w-full px-6 py-3 rounded-full font-bold bg-brand text-on-brand cursor-pointer">Kirim ulasan</button>
                    </form>
                </section>
            </main>
            <BannerBottom />
        </div>
    )
}
export default Item
