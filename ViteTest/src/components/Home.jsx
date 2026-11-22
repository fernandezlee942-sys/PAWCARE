import './css/HomeStyle.css'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import { DataProdukDummy as DataProduk} from '../js/DataProduk'
import { Shared } from '../js/Shared'
import { ScriptHome } from '../js/ScriptHome'
import { Accordion } from '../js/Accordion'
function Home(){
    return(
    <div>
        <BannerTop/>
        <main className="ContentWrapper">
            <section
                className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 sm:pt-10 pb-10 sm:pb-12 grid md:grid-cols-2 gap-8 items-center">
                <div className="text-center md:text-left">
                    <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                        Dokter, perawatan, dan perlengkapan untuk hewan kesayanganmu.
                    </h1>
                    <p className="mt-4 text-base sm:text-lg max-w-md mx-auto md:mx-0 text-muted">
                        Booking dokter hewan, grooming, dan pet hotel. Belanja makanan serta obat rutin, bisa dikirim
                        otomatis.
                    </p>
                    <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                        <a href="vet.html#booking"
                            className="px-6 py-3 rounded-full font-bold bg-brand text-on-brand text-center">Booking sekarang</a>
                        <a href="#produk" className="px-6 py-3 rounded-full font-bold btn-ghost text-center">Belanja produk</a>
                    </div>
                </div>
                <div className="relative h-56 sm:h-72 md:h-80">
                    <div className="hero-blob absolute inset-0 overflow-hidden">
                        <img src="logo/DOGnCAT.jpg" alt="Anak anjing dan kucing bermain bersama"
                            className="w-full h-full object-cover"/>
                    </div>
                </div>
            </section>

            <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
                <h2 className="font-display text-2xl sm:text-3xl font-bold">Layanan</h2>
                <p className="mt-1 text-muted">Pilih layanan, lalu booking jadwal dan cabang yang paling dekat.</p>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    <a href="vet.html#booking" className="card svc p-5" style={{ '--c': 'var(--tint-1)' }}>
                        <span className="svc-ico">🩺</span>
                        <h3 className="font-display text-lg font-semibold">Dokter hewan</h3>
                        <p className="text-muted text-sm mt-1">Konsultasi dan pemeriksaan umum.</p>
                        <p className="mt-3 font-bold text-brand-strong">Mulai Rp 120.000</p>
                    </a>
                    <a href="vet.html#booking" className="card svc p-5" style={{ '--c': 'var(--tint-2)' }}>
                        <span className="svc-ico">💉</span>
                        <h3 className="font-display text-lg font-semibold">Vaksinasi</h3>
                        <p className="text-muted text-sm mt-1">Vaksin rutin sesuai usia hewan.</p>
                        <p className="mt-3 font-bold text-brand-strong">Mulai Rp 200.000</p>
                    </a>
                    <a href="Layanan.html" className="card svc p-5" style={{ '--c': 'var(--tint-3)' }}>
                        <span className="svc-ico">🛁</span>
                        <h3 className="font-display text-lg font-semibold">Grooming</h3>
                        <p className="text-muted text-sm mt-1">Paket Basic, Premium, dan Deluxe.</p>
                        <p className="mt-3 font-bold text-brand-strong">Mulai Rp 50.000</p>
                    </a>
                    <a href="vet.html#booking" className="card svc p-5" style={{ '--c': 'var(--tint-4)' }}>
                        <span className="svc-ico">🏡</span>
                        <h3 className="font-display text-lg font-semibold">Pet hotel</h3>
                        <p className="text-muted text-sm mt-1">Kennel bersih, dipantau setiap hari.</p>
                        <p className="mt-3 font-bold text-brand-strong">Rp 90.000 / malam</p>
                    </a>                </div>
                <div className="mt-4 text-sm"><a href="vet.html#dokter" className="back-link">Lihat dokter dan cabang →</a></div>
            </section>

            <section id="produk" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
                <div className="flex items-end justify-between gap-3">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold">Produk kami</h2>
                    <a href="Troli.html" className="back-link text-sm whitespace-nowrap">Lihat troli →</a>
                </div>

                <div className="mt-5 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
                    <div id="filters" className="filters flex gap-2 md:flex-wrap" role="group" aria-label="Filter kategori">
                        <button className="chip" data-cat="All" aria-pressed="true">Semua</button>
                        <button className="chip" data-cat="Cat" aria-pressed="false">Cat</button>
                        <button className="chip" data-cat="Dog" aria-pressed="false">Dog</button>
                        <button className="chip" data-cat="Food" aria-pressed="false">Food</button>
                        <button className="chip" data-cat="Accessories" aria-pressed="false">Accessories</button>
                        <button className="chip" data-cat="Obat" aria-pressed="false">Obat</button>
                    </div>

                    <input id="search" type="search" placeholder="Cari produk..." aria-label="Cari produk" className="search-input w-full md:w-72 px-4 py-2.5 rounded-full"/>
                </div>

                <p className="sub-banner mt-4">Makanan dan obat rutin? Pilih <b>Langganan</b> di kartu produk, kami kirim
                    otomatis sesuai jadwalmu.</p>
                <p id="count" className="mt-4 text-sm font-semibold text-muted" aria-live="polite"></p>
                <div id="grid" className="mt-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"></div>
                <p id="empty" className="hidden text-center py-16 font-semibold text-muted">
                    Produk tidak ditemukan. Coba kata kunci lain atau pilih kategori Semua.
                </p>
            </section>

            <section id="ulasan" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
                <div className="flex items-end justify-between gap-3">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold">Kata pelanggan</h2>
                    <a href="vet.html#ulasan" className="back-link text-sm whitespace-nowrap">Semua ulasan →</a>
                </div>
                <div id="reviews" className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5"></div>
            </section>

            <section id="kenapa"
                className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                <div className="card p-5 sm:p-6">
                    <h3 className="font-display text-xl font-semibold">Bahan aman</h3>
                    <p className="mt-2 text-muted">Setiap produk dipilih dengan bahan yang ramah untuk hewan.</p>
                </div>
                <div className="card p-5 sm:p-6">
                    <h3 className="font-display text-xl font-semibold">Pengiriman cepat</h3>
                    <p className="mt-2 text-muted">Pesanan dikemas hari yang sama sebelum pukul 15.00.</p>
                </div>
                <div className="card p-5 sm:p-6">
                    <h3 className="font-display text-xl font-semibold">Bisa ditukar</h3>
                    <p className="mt-2 text-muted">Tidak cocok dengan hewan Anda? Tukar dalam 7 hari.</p>
                </div>
            </section>
            <section id="kenapa"
                className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                <div className="card p-5 sm:p-6">
                    <h3 className="font-display text-xl font-semibold">Bahan aman</h3>
                    <p className="mt-2 text-muted">Setiap produk dipilih dengan bahan yang ramah untuk hewan.</p>
                </div>
                <div className="card p-5 sm:p-6">
                    <h3 className="font-display text-xl font-semibold">Pengiriman cepat</h3>
                    <p className="mt-2 text-muted">Pesanan dikemas hari yang sama sebelum pukul 15.00.</p>
                </div>
                <div className="card p-5 sm:p-6">
                    <h3 className="font-display text-xl font-semibold">Bisa ditukar</h3>
                    <p className="mt-2 text-muted">Tidak cocok dengan hewan Anda? Tukar dalam 7 hari.</p>
                </div>
            </section>

            <div id="AboutUs" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
                <h1>ABOUT US</h1>
                <hr/>
                Online shop berbasis web yang menyediakan berbagai jenis layanan untuk kebutuhan hewan peliharaan
                <div className="scroll-container">
                    <div className="scroll-item"><img src="img/DogSlipper.jpg" alt="Gambar BebekTerbang1234"/></div>
                    <div className="scroll-item"><img src="img/Dawg.jpeg" alt="Gambar BebekTerbang1234"/></div>
                    <div className="scroll-item"><img src="img/Dawg1.jpg" alt="Gambar BebekTerbang1234"/></div>
                </div>
            </div>

            <div id="Location" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
                <h1>Location</h1>
                <hr/>
                Jalan BebekTerbang1234 No. 103
                <br/>
                Cabang Athena: Jalan Anjing Bertelur No. 107
            </div>

            <div id="Contact" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
                <h1>Customer Support</h1>
                <hr/>
                Email - ferfer123@gmail.com
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
                    Social Media - 
                    <a target="_blank" href="https://www.instagram.com/prabowo/">
                        <img src="logo/IG.png" width="20px" height="20px" alt=""/>
                    </a>
                </div>

                <div className="WAcontainer" style={{marginTop: '0px'}}>
                    Whastaspp :  
                    <a target="_blank" href="https://wa.me/6281265254534?text=Fernandez%20ganteng%20sekali!">+6281265254534</a>
                </div>

                <hr/>
                <h1>Jam Operasional PawCare:</h1>
                Setiap Senin-Sabtu (Tanggal merah/hari libuar nasional tidak aktif)
                <br/>
                08:00-20:00
                <br/>
                Chat Fast Respon:
                <br/>
                10:00--18:00
                <hr/>
                <h1>Pilihan Belanja di PawCare</h1>
                Temukan beragam barang/jasa untuk hewan peliharaan di PawCare
                <br/>
                <br/>
                <a href="Layanan.html">Lihat Opsi Barang/Jasa</a>
            </div>
            <section className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
                <h1 className="font-display text-2xl sm:text-3xl font-bold mb-4">Gallery</h1>
                <div className="grid-container">
                    <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1" alt="Gambar 1"/>
                    <img src="https://images.unsplash.com/photo-1587300003388-59208cc962cb" alt="Gambar 2"/>
                    <img src="https://images.unsplash.com/photo-1576201836106-db1758fd1c97" alt="Gambar 3"/>
                    <img src="https://images.unsplash.com/photo-1601758228041-f3b2795255f1" alt="Gambar 4"/>
                    <img src="https://images.unsplash.com/photo-1548767797-d8c844163c4c" alt="Gambar 5"/>
                    <img src="https://images.unsplash.com/photo-1534361960057-19889db9621e" alt="Gambar 6"/>
                </div>
            </section>
            <div id="FAQ" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
                <h1>FAQ</h1>
                <hr/>
                <details>
                    <summary>Q1: Apakah Developer Website Ini Ganteng?</summary>
                    <p>Ya, Developer website ini sangatlah tampan</p>
                </details>

                <details>
                    <summary>Q2: Apakah Developer Website Ini Sangat Ganteng?</summary>
                    <p>Ya, Developer website ini sangatlah amat GANTENG</p>
                </details>

            </div>

            <footer className="text-center py-8 px-4 text-sm text-muted border-t-[1.5px] border-line">
                <div className="mb-2 flex flex-wrap justify-center gap-4 font-semibold">
                    <a href="index.html">Beranda</a><a href="Layanan.html">Layanan</a><a href="vet.html">Dokter</a><a
                        href="Troli.html">Troli</a><a href="Account.html">Akun</a>
                </div>
                © 2026 <span className="font-display font-semibold text-brand-strong">PawCare</span>
            </footer>
            
        </main>

        <dialog id="sub-dialog" className="sub-dialog" aria-labelledby="sub-title">
            <form method="dialog" id="sub-form">
                <h3 id="sub-title" className="font-display text-xl font-semibold">Langganan produk</h3>
                <p id="sub-name" className="mt-1 font-semibold text-brand-strong"></p>
                <label htmlFor="sub-qty" className="field-label">Jumlah tiap kirim</label>
                <input id="sub-qty" type="number" min="1" max="10" value="1"
                    className="search-input w-full px-4 py-2.5 rounded-2xl"/>
                <label htmlFor="sub-freq" className="field-label">Dikirim</label>
                <select id="sub-freq" className="search-input w-full px-4 py-2.5 rounded-2xl">
                    <option value="14">Setiap 2 minggu</option>
                    <option value="30" selected>Setiap bulan</option>
                    <option value="60">Setiap 2 bulan</option>
                </select>
                <p id="sub-next" className="mt-3 text-sm text-muted"></p>
                <div className="mt-5 flex gap-3 justify-end">
                    <button value="cancel" className="px-5 py-2.5 rounded-full font-bold btn-ghost">Batal</button>
                    <button id="sub-ok" value="ok" className="px-5 py-2.5 rounded-full font-bold bg-brand text-on-brand">Mulai
                        langganan</button>
                </div>
            </form>
        </dialog>
        <div id="toast" className="toast" role="status"></div>
        <BannerBottom/>
    </div>

    )
}
export default Home




