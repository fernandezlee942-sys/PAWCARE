import './css/HomeStyle.css'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'

import { Shared } from '../js/Shared'
import { Vet as Vetscript } from '../js/Vet'

function Vet(){
    return(
    <div class="bg-page text-ink font-body ContentWrapper">
        <BannerTop/>
        <main>
            <section class="bg-(--tint-1)">
                <div class="max-w-6xl mx-auto px-4 sm:px-5 pt-10 sm:pt-14 text-center md:text-left">
                    <h1 class="font-display text-3xl sm:text-5xl font-bold">Dokter Hewan</h1>
                    <p class="mt-2 max-w-xl mx-auto md:mx-0 text-muted">Konsultasi, vaksinasi, dan pet hotel bersama dokter
                        hewan berpengalaman, di cabang terdekat.</p>
                    <p class="mt-3 text-sm font-semibold text-muted">Senin - Sabtu, 08:00 - 20:00 (libur nasional tutup)
                    </p>
                    <nav id="tabs" class="mt-8 flex gap-1 overflow-x-auto text-left" role="tablist"
                        aria-label="Menu dokter"></nav>
                </div>
            </section>
            <section class="max-w-6xl mx-auto px-4 sm:px-5 pt-10 pb-16">
                <div id="view"></div>
            </section>
        </main>

        <footer class="text-center py-8 px-4 text-sm text-muted border-t-[1.5px] border-line">
            <div class="mb-2 flex flex-wrap justify-center gap-4 font-semibold">
                <a href="Home.html">Beranda</a><a href="Layanan.html">Layanan</a><a href="vet.html">Dokter</a><a
                    href="Troli.html">Troli</a><a href="Account.html">Akun</a>
            </div>
            © 2026 <span class="font-display font-semibold text-brand-strong">PawCare</span>
        </footer>


        <div id="toast" class="toast" role="status"></div>
        <BannerBottom/>
    </div>
    )
}
export default Vet