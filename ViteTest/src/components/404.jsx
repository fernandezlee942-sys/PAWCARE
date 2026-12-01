import './css/HomeStyle.css'
import { Link } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'

// Halaman 404 — rute tidak dikenal (catch-all di App.jsx)
function NotFound() {
    return (
        <div className="bg-page text-ink font-body ContentWrapper">
            <BannerTop />
            <main className="max-w-6xl mx-auto px-4 sm:px-5 py-16 sm:py-24 text-center">
                <div className="text-7xl sm:text-8xl" aria-hidden="true">🐾</div>
                <h1 className="font-display text-6xl sm:text-7xl font-bold mt-4 text-brand-strong">404</h1>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2">Halaman tidak ditemukan</h2>
                <p className="mt-3 text-muted max-w-md mx-auto">
                    Halaman yang kamu cari sudah pindah, terhapus, atau memang tidak pernah ada.
                    Mungkin si berbulu menyembunyikannya di bawah kandang.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                    <Link to="/" className="px-6 py-3 rounded-full font-bold bg-brand text-on-brand">Kembali ke Beranda</Link>
                    <Link to="/#produk" className="px-6 py-3 rounded-full font-bold btn-ghost">Lihat produk</Link>
                </div>
            </main>
            <BannerBottom />
        </div>
    )
}
export default NotFound
