import './css/HomeStyle.css'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import LoadingCat from './LoadingCat.jsx'
import ProdImg from './ProdImg'
import GambarWeb from './GambarWeb'
import { useShop } from '../logic/shop.jsx'
import { useBooking } from '../logic/booking.jsx'
import { useAuth } from '../logic/auth.jsx'
import { useToast } from '../logic/toast.jsx'
import { rp, openDialog, closeDialog } from '../logic/utils.js'
import { webImg, katImg, prodImg } from '../supabase.js'
import SubscriptionForm from './Form/SubscriptionForm.jsx'

const isSub = (p) => p.cats.includes('Food') || p.cats.includes('Obat');
const tint = (p) => (p.id % 6) + 1;

function Home() {
  const shop = useShop();
  const booking = useBooking();
  const auth = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [activeCat, setActiveCat] = useState('All');
  const [query, setQuery] = useState('');
  const faqRef = useRef(null);

  /* dialog langganan (dulu ScriptHome.js) */
  const dlgRef = useRef(null);
  const [subItem, setSubItem] = useState(null);
  const [subQty, setSubQty] = useState(1);
  const [subFreq, setSubFreq] = useState('30');

  /* pilihan frekuensi langganan datang dari pengaturan toko
     (tabel pengaturan), bukan daftar yang tertulis di kode */
  const freqOptions = shop.pengaturan.frekuensiLangganan;
  const freqLabel = (hari) => freqOptions.find((f) => String(f.hari) === String(hari))?.label || '';
  const nextDate = (d) => { const t = new Date(); t.setDate(t.getDate() + Number(d)); return t.toISOString().slice(0, 10); };

  function openSub(p) {
    setSubItem(p);
    setSubQty(1);
    setSubFreq('30');
    openDialog(dlgRef.current);
  }
  async function confirmSub() {
    if (!subItem) return;
    const r = await shop.addSubscription({
      product: subItem, jumlah: Number(subQty) || 1,
      frekuensi: freqLabel(subFreq), nextDate: nextDate(subFreq),
    });
    if (!r.ok) { toast(r.msg); return; }
    toast('Langganan ' + subItem.nama_produk + ' sudah aktif.');
    closeDialog(dlgRef.current);
  }

  /* daftar filter dibangkitkan dari tabel categories yang dimuat
     provider shop: SEMUA kategori menjadi tombol, termasuk yang
     belum punya produk sama sekali. Kategori baru yang dibuat
     admin langsung muncul sebagai tombol. */
  const daftarKategori = [...new Set(shop.categories.map((c) => c.nama_kategori).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));

  /* filter + pencarian produk */
  const q = query.trim().toLowerCase();
  const list = shop.PRODUCTS.filter((p) =>
    p.aktif !== false &&
    (activeCat === 'All' || p.nama_kategori === activeCat) &&
    (!q || p.nama_produk.toLowerCase().includes(q) || p.nama_kategori.toLowerCase().includes(q)));

  /* Keadaan kosong untuk satu kategori tertentu (bukan Semua dan
     bukan hasil pencarian) dihiasi gambar placeholder kategori
     itu, disusun lewat rantai yang sama seperti gambar default
     produk: bucket "placeholder" dulu lewat katImg, lalu bucket
     "produk" lewat prodImg. ProdImg yang menelusuri rantainya. */
  const katAktif = activeCat !== 'All'
    ? shop.categories.find((c) => c.nama_kategori === activeCat)
    : null;
  const tampilGambarKosong = !list.length && !!katAktif && !q;
  const produkGambarKosong = katAktif ? {
    id_product: 'kategori-' + katAktif.id_category,
    nama_produk: katAktif.nama_kategori,
    imgStorage: '',
    img: katAktif.gambar_default ? katImg(katAktif.gambar_default) : '',
    imgProduk: katAktif.gambar_default ? prodImg(katAktif.gambar_default) : '',
    emoji: '🐾',
  } : null;

  /* ulasan terbaru (dulu ScriptHome.js reviewList) */
  const latest = [...booking.reviews].slice(-3).reverse().map((r) => ({
    rating: r.rating, ulasan: r.ulasan,
    who: auth.userById(r.user_id)?.nama_lengkap || 'Tamu',
    tgt: r.target_type === 'doctor'
      ? booking.vetById(r.target_id)?.nama_dokter
      : booking.serviceById(r.target_id)?.nama_layanan,
  })).filter((r) => r.tgt);

  /* FAQ: membuka satu menutup yang lain (dulu Accordion.js) */
  function faqToggle(e) {
    if (!e.target.open || !faqRef.current) return;
    faqRef.current.querySelectorAll('details').forEach((d) => { if (d !== e.target) d.open = false; });
  }

  return (
    <div>
      <LoadingCat show={!shop.catalogReady || !booking.bookingReady} />
      <BannerTop />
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
              <Link to="/vet#booking"
                className="px-6 py-3 rounded-full font-bold bg-brand text-on-brand text-center">Booking sekarang</Link>
              <a href="#produk" className="px-6 py-3 rounded-full font-bold btn-ghost text-center">Belanja produk</a>
            </div>
          </div>
          <div className="relative aspect-[11/6]">
            <div className="hero-blob absolute inset-0 overflow-hidden">
              <GambarWeb src={webImg('DOGnCAT.jpg')} alt="Anak anjing dan kucing bermain bersama"
                className="w-full h-full object-cover" />
            </div>
          </div>
        </section>

        <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">Layanan</h2>
          <p className="mt-1 text-muted">Pilih layanan, lalu booking jadwal dan cabang yang paling dekat.</p>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <Link to="/vet#booking" className="card svc p-5" style={{ '--c': 'var(--tint-1)' }}>
              <span className="svc-ico">🩺</span>
              <h3 className="font-display text-lg font-semibold">Dokter hewan</h3>
              <p className="text-muted text-sm mt-1">Konsultasi dan pemeriksaan umum.</p>
              <p className="mt-3 font-bold text-brand-strong">Mulai Rp 75.000</p>
            </Link>
            <Link to="/vet#booking" className="card svc p-5" style={{ '--c': 'var(--tint-2)' }}>
              <span className="svc-ico">💉</span>
              <h3 className="font-display text-lg font-semibold">Vaksinasi</h3>
              <p className="text-muted text-sm mt-1">Vaksin rutin sesuai usia hewan.</p>
              <p className="mt-3 font-bold text-brand-strong">Mulai Rp 150.000</p>
            </Link>
            <Link to="/layanan" className="card svc p-5" style={{ '--c': 'var(--tint-3)' }}>
              <span className="svc-ico">🛁</span>
              <h3 className="font-display text-lg font-semibold">Grooming</h3>
              <p className="text-muted text-sm mt-1">Paket Basic, Premium, dan Anti Kutu.</p>
              <p className="mt-3 font-bold text-brand-strong">Mulai Rp 50.000</p>
            </Link>
            <Link to="/vet#booking" className="card svc p-5" style={{ '--c': 'var(--tint-4)' }}>
              <span className="svc-ico">🏡</span>
              <h3 className="font-display text-lg font-semibold">Pet hotel</h3>
              <p className="text-muted text-sm mt-1">Kennel bersih, dipantau setiap hari.</p>
              <p className="mt-3 font-bold text-brand-strong">Rp 90.000 / malam</p>
            </Link>
          </div>
          <div className="mt-4 text-sm"><Link to="/vet#dokter" className="back-link">Lihat dokter dan cabang →</Link></div>
        </section>

        <section id="produk" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Produk kami</h2>
            <Link to="/troli" className="back-link text-sm whitespace-nowrap">Lihat troli →</Link>
          </div>

          <div className="mt-5 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
            <div id="filters" className="filters flex gap-2 md:flex-wrap" role="group" aria-label="Filter kategori">
              {['All', ...daftarKategori].map((c) => (
                <button key={c} className="chip" data-cat={c} aria-pressed={String(activeCat === c)}
                  onClick={() => setActiveCat(c)}>{c === 'All' ? 'Semua' : c}</button>
              ))}
            </div>

            <input id="search" type="search" placeholder="Cari produk..." aria-label="Cari produk"
              className="search-input w-full md:w-72 px-4 py-2.5 rounded-full"
              value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>

          <p className="sub-banner mt-4">Makanan dan obat rutin? Pilih <b>Langganan</b> di kartu produk. Kami kirim
            otomatis sesuai jadwalmu.</p>
          <p id="count" className="mt-4 text-sm font-semibold text-muted" aria-live="polite">{list.length} produk ditampilkan</p>

          <div id="grid" className="mt-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {list.map((p) => {
              const s = shop.stockOf(p.id);
              const sold = s <= 0;
              const liked = shop.wish.includes(p.id);
              const note = sold ? 'Stok habis' : s <= 5 ? `Sisa ${s} lagi!` : '';
              return (
                <article key={p.id} className="card flex flex-col h-full" data-id={p.id}>
                  <div className="thumb relative shrink-0" style={{ background: `var(--tint-${tint(p)})` }}>
                    <ProdImg p={p} className="w-full h-full object-cover" />
                    <button type="button" aria-pressed={String(liked)}
                      aria-label={(liked ? 'Hapus dari' : 'Tambah ke') + ' wishlist'}
                      onClick={() => toast(shop.toggleWish(p.id))}
                      className="absolute top-2 right-2 w-10 h-10 rounded-full bg-white/90 border-[1.5px] border-line text-lg cursor-pointer">{liked ? '❤️' : '🤍'}</button>
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <span className="tag self-start">{p.cats.join(' · ')}</span>
                    <h3 className="mt-2 font-semibold leading-snug min-h-[2.75rem]">
                      <Link to={'/item/' + p.id}>{p.nama_produk}</Link>
                    </h3>
                    <p className="mt-1 font-bold text-brand-strong">{rp(p.price)}</p>
                    <p className={`text-xs font-semibold min-h-4 ${s <= 5 ? 'text-brand-strong' : 'text-muted'}`}>{note}</p>

                    <div className="mt-auto pt-3 flex flex-col gap-2">
                      <div className="h-10">
                        {isSub(p) && (
                          <button type="button" onClick={() => openSub(p)}
                            className="w-full h-10 rounded-full border-[1.5px] border-brand-strong text-brand-strong text-sm font-bold cursor-pointer hover:bg-(--tint-1)">Langganan</button>
                        )}
                      </div>
                      <div className="grid grid-cols-[auto_1fr] gap-2">
                        <button type="button" disabled={sold} aria-label={`Tambah ${p.nama_produk} ke keranjang`}
                          onClick={() => toast(shop.addToCart(p.id).msg)}
                          className="w-11 h-11 rounded-full border-[1.5px] border-brand-strong text-brand-strong text-2xl font-bold leading-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">+</button>
                        <button type="button" disabled={sold}
                          onClick={() => { const r = shop.addToCart(p.id, true); if (!r.ok) return toast(r.msg); navigate('/troli'); }}
                          className="h-11 rounded-full bg-brand text-on-brand font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">{sold ? 'Habis' : 'Beli'}</button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {tampilGambarKosong && (
            <div className="mx-auto mt-10 w-40 h-40" aria-hidden="true">
              <ProdImg p={produkGambarKosong} className="w-full h-full object-contain" />
            </div>
          )}
          <p id="empty" className={`text-center py-16 font-semibold text-muted ${list.length ? 'hidden' : ''}`}>
            Produk tidak ditemukan. Coba kata kunci lain atau pilih kategori Semua.
          </p>
        </section>

        <section id="ulasan" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Kata pelanggan</h2>
            <Link to="/vet#ulasan" className="back-link text-sm whitespace-nowrap">Semua ulasan →</Link>
          </div>
          <div id="reviews" className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {latest.map((r, i) => (
              <article key={i} className="card review">
                <div className="stars" aria-label={`Rating ${r.rating} dari 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                <p className="mt-2">{r.ulasan}</p>
                <p className="mt-3 text-sm text-muted">{r.who} untuk {r.tgt}</p>
              </article>
            ))}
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
          <hr />
          Online shop berbasis web yang menyediakan berbagai jenis layanan untuk kebutuhan hewan peliharaan
          <div className="scroll-container">
            <div className="scroll-item"><GambarWeb src={webImg('DogSlipper.jpg')} alt="Gambar BebekTerbang1234" /></div>
            <div className="scroll-item"><GambarWeb src={webImg('Dawg.jpeg')} alt="Gambar BebekTerbang1234" /></div>
            <div className="scroll-item"><GambarWeb src={webImg('Dawg1.jpg')} alt="Gambar BebekTerbang1234" /></div>
          </div>
        </div>

        <div id="Location" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
          <h1>Location</h1>
          <hr />
          Jalan BebekTerbang1234 No. 103
          <br />
          Cabang Athena: Jalan Anjing Bertelur No. 107
        </div>

        <div id="Contact" className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
          <h1>Customer Support</h1>
          <hr />
          <div className="contact-rows">
            <div className="contact-row">
              <span className="contact-label">Email</span>
              <a href="mailto:ferfer123@gmail.com">ferfer123@gmail.com</a>
            </div>
            <div className="contact-row">
              <span className="contact-label">WhatsApp</span>
              <a target="_blank" rel="noreferrer" href="https://wa.me/6281265254534?text=Fernandez%20ganteng%20sekali!">+6281265254534</a>
            </div>
            <div className="contact-row">
              <span className="contact-label">Social Media</span>
              <span className="contact-icons">
                <a target="_blank" rel="noreferrer" href="https://www.instagram.com/prabowo/" aria-label="Instagram PawCare">
                  <GambarWeb src={webImg('IG.png')} width="22" height="22" alt="Instagram" inline />
                </a>
              </span>
            </div>
          </div>

          <hr />
          <h1>Jam Operasional PawCare:</h1>
          Setiap Senin sampai Sabtu (tanggal merah dan hari libur nasional tidak aktif)
          <br />
          08.00 sampai 20.00
          <br />
          Chat Fast Respon:
          <br />
          10.00 sampai 18.00
          <hr />
          <h1>Pilihan Belanja di PawCare</h1>
          Temukan beragam barang/jasa untuk hewan peliharaan di PawCare
          <br />
          <br />
          <Link to="/layanan">Lihat Opsi Barang/Jasa</Link>
        </div>
        <section className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
          <h1 className="font-display text-2xl sm:text-3xl font-bold mb-4">Gallery</h1>
          <div className="grid-container">
            <GambarWeb src={webImg('galeri-1.jpg')} alt="Gambar 1" />
            <GambarWeb src={webImg('galeri-2.jpg')} alt="Gambar 2" />
            <GambarWeb src={webImg('galeri-3.jpg')} alt="Gambar 3" />
            <GambarWeb src={webImg('galeri-4.jpg')} alt="Gambar 4" />
            <GambarWeb src={webImg('galeri-5.jpg')} alt="Gambar 5" />
            <GambarWeb src={webImg('galeri-6.jpg')} alt="Gambar 6" />
          </div>
        </section>
        <div id="FAQ" ref={faqRef} className="max-w-6xl mx-auto px-4 sm:px-5 pb-12 sm:pb-16">
          <h1>FAQ</h1>
          <hr />
          <details onToggle={faqToggle}>
            <summary>Q1: Apakah Developer Website Ini Ganteng?</summary>
            <p>Ya, Developer website ini sangatlah tampan</p>
          </details>

          <details onToggle={faqToggle}>
            <summary>Q2: Apakah Developer Website Ini Sangat Ganteng?</summary>
            <p>Ya, Developer website ini sangatlah amat GANTENG</p>
          </details>

        </div>

        <footer className="text-center py-8 px-4 text-sm text-muted border-t-[1.5px] border-line">
          <div className="mb-2 flex flex-wrap justify-center gap-4 font-semibold">
            <Link to="/">Beranda</Link><Link to="/layanan">Layanan</Link><Link to="/vet">Dokter</Link><Link to="/troli">Troli</Link><Link to="/account">Akun</Link>
          </div>
          © 2026 <span className="font-display font-semibold text-brand-strong">PawCare</span>
        </footer>

      </main>

<SubscriptionForm dlgRef={dlgRef} subItem={subItem} subQty={subQty} setSubQty={setSubQty} subFreq={subFreq} setSubFreq={setSubFreq} freqOptions={freqOptions} nextDateStr={nextDate(subFreq)} onConfirm={confirmSub} />
      <BannerBottom />
    </div>

  )
}
export default Home
