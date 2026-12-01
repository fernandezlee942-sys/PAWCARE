import './css/HomeStyle.css'
import { Link } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import { useAuth } from '../logic/auth.jsx'

// Halaman 403 — sudah login tapi peran (user_privilege) tidak punya akses,
// misalnya membuka /admin dengan akun customer / staff_groomer.
function Forbidden() {
    const auth = useAuth();
    return (
        <div className="bg-page text-ink font-body ContentWrapper">
            <BannerTop />
            <main className="max-w-6xl mx-auto px-4 sm:px-5 py-16 sm:py-24 text-center">
                <div className="text-7xl sm:text-8xl" aria-hidden="true">🚪</div>
                <h1 className="font-display text-6xl sm:text-7xl font-bold mt-4 text-brand-strong">403</h1>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2">Akses ditolak</h2>
                <p className="mt-3 text-muted max-w-md mx-auto">
                    {auth.user
                        ? <>Kamu masuk sebagai <b>{auth.user.nama_lengkap}</b> ({auth.user.user_privilege}), dan peran ini tidak punya izin membuka halaman tersebut.</>
                        : <>Halaman ini hanya untuk peran tertentu. Masuk dulu dengan akun yang punya izin.</>}
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                    <Link to="/" className="px-6 py-3 rounded-full font-bold bg-brand text-on-brand">Kembali ke Beranda</Link>
                    <Link to="/account" className="px-6 py-3 rounded-full font-bold btn-ghost">{auth.user ? 'Ke akun saya' : 'Masuk / daftar'}</Link>
                </div>
            </main>
            <BannerBottom />
        </div>
    )
}
export default Forbidden
