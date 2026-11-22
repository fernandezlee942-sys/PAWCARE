import './css/HomeStyle.css'
import './css/LayananStyle.css'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import { Shared } from '../js/Shared'
import { LayananScript } from '../js/LayananScript'
function Layanan(){
    return(
    <div className="bg-page text-ink font-body ContentWrapper">
        <BannerTop/>

        <main>
            <section className="bg-(--tint-1)">
            <div className="max-w-6xl mx-auto px-4 sm:px-5 py-10 sm:py-14 text-center md:text-left">
                <h1 className="font-display text-3xl sm:text-5xl font-bold">Grooming</h1>
                <p className="mt-2 max-w-xl mx-auto md:mx-0 text-muted">Pilih paket perawatan yang sesuai untuk hewan
                kesayanganmu. Dikerjakan groomer berpengalaman, di cabang terdekat.</p>
                <p className="mt-3 text-sm font-semibold text-muted">Senin - Sabtu, 08:00 - 20:00 (libur nasional tutup)
                </p>
            </div>
            </section>

            <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-5 pt-10 pb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Pilih paket</h2>
            <p className="mt-1 text-muted">Harga sama untuk kucing dan anjing.</p>

            <div id="paket-grid" className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch"></div>
            </section>

            <section id="booking" className="max-w-6xl mx-auto px-4 sm:px-5 pb-16">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Booking grooming</h2>
            <p className="mt-1 text-muted">Isi data berikut, kami akan konfirmasi jadwalnya.</p>

            <form id="form-booking" className="card form-card mt-5 max-w-xl p-5 sm:p-6" novalidate>
                
                <div className="field">
                <label for="pemilik" className="field-label mt-0">Nama pemilik</label>
                <input type="text" id="pemilik" name="pemilik" autocomplete="name" className="search-input w-full px-4 py-2.5 rounded-2xl select-text aria-invalid:border-(--brand-strong)!"/>
                <p className="pesan-error min-h-5 text-sm text-brand-strong"></p>
                </div>

                <div className="field">
                <label for="hewan" className="field-label mt-0">Jenis hewan</label>
                <select id="hewan" name="hewan"
                    className="search-input w-full px-4 py-2.5 rounded-2xl aria-invalid:border-(--brand-strong)!">
                    <option value="">-- Pilih --</option>
                    <option value="Kucing">Kucing</option>
                    <option value="Anjing">Anjing</option>
                </select>
                <p className="pesan-error min-h-5 text-sm text-brand-strong"></p>
                </div>

                <div className="field">
                <label for="layanan-pilihan" className="field-label mt-0">Paket</label>
                <select id="layanan-pilihan" name="layanan"
                    className="search-input w-full px-4 py-2.5 rounded-2xl aria-invalid:border-(--brand-strong)!"></select>
                <p className="pesan-error min-h-5 text-sm text-brand-strong"></p>
                </div>

                <div className="field">
                <label for="cabang" className="field-label mt-0">Cabang</label>
                <select id="cabang" name="cabang"
                    className="search-input w-full px-4 py-2.5 rounded-2xl aria-invalid:border-(--brand-strong)!"></select>
                <p className="pesan-error min-h-5 text-sm text-brand-strong"></p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <div className="field">
                    <label for="tanggal" className="field-label mt-0">Tanggal</label>
                    <input type="date" id="tanggal" name="tanggal" className="search-input w-full px-4 py-2.5 rounded-2xl select-text aria-invalid:border-(--brand-strong)!"/>
                    <p className="pesan-error min-h-5 text-sm text-brand-strong"></p>
                </div>
                <div className="field">
                    <label for="jam" className="field-label mt-0">Jam</label>
                    <select id="jam" name="jam"
                    className="search-input w-full px-4 py-2.5 rounded-2xl aria-invalid:border-(--brand-strong)!"></select>
                    <p className="pesan-error min-h-5 text-sm text-brand-strong"></p>
                </div>
                </div>

                <div id="ringkasan" className="mt-2 rounded-2xl bg-(--tint-1) px-4 py-3 font-bold" aria-live="polite">
                Total: pilih paket dulu</div>

                <button type="submit"
                className="mt-5 w-full px-6 py-3 rounded-full font-bold bg-brand text-on-brand cursor-pointer">Kirim
                booking</button>
            </form>

            <div id="sukses" className="sub-banner mt-4 max-w-xl" role="status" hidden></div>
            </section>
        </main>

        <footer className="text-center py-8 px-4 text-sm text-muted border-t-[1.5px] border-line">
            <div className="mb-2 flex flex-wrap justify-center gap-4 font-semibold">
            <a href="index.html">Beranda</a><a href="Layanan.html">Layanan</a><a href="vet.html">Dokter</a><a
                href="Troli.html">Troli</a><a href="Account.html">Akun</a>
            </div>
            © 2026 <span className="font-display font-semibold text-brand-strong">PawCare</span>
        </footer>

        <div id="toast" className="toast" role="status"></div>
        <BannerBottom/>
    </div>
    )
}
export default Layanan