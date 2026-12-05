import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../../logic/shop.jsx'
import { useAuth } from '../../logic/auth.jsx'
import { useToast } from '../../logic/toast.jsx'
import { tanggalLokal } from '../../logic/utils.js'

function ProdukReviewForm({ product: p }) {
  const shop = useShop();
  const auth = useAuth();
  const toast = useToast();
  const [rating, setRating] = useState('5');
  const [ulasan, setUlasan] = useState('');
  const [error, setError] = useState('');

  async function kirimUlasan(e) {
    e.preventDefault();
    if (!auth.user) return setError('Masuk dulu untuk menulis ulasan.');
    if (ulasan.trim().length < 5) return setError('Tulis ulasan minimal 5 karakter.');
    const r = await shop.addProductReview({
      product_id: p.id, user_id: auth.user.id_user,
      rating: Number(rating), ulasan: ulasan.trim(), tanggal_ulasan: tanggalLokal(),
    });
    if (!r) return setError('Ulasan gagal disimpan. Silakan coba lagi.');
    setUlasan(''); setError('');
    toast('Ulasan berhasil terkirim.');
  }

  return (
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
  );
}
export default ProdukReviewForm
