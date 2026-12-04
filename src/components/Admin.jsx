import './css/HomeStyle.css'
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import Forbidden from './403.jsx'
import { useShop } from '../logic/shop.jsx'
import { useBooking } from '../logic/booking.jsx'
import { usePets } from '../logic/pets.jsx'
import { useAuth } from '../logic/auth.jsx'
import { useToast } from '../logic/toast.jsx'
import { rp } from '../logic/utils.js'

// Panel admin — halaman terbatas peran:
// belum login -> diarahkan ke /account; login tapi bukan admin -> 403.
// Selain ringkasan + tabel, admin bisa INPUT data master (dokter,
// layanan, cabang, kennel, produk, kategori, brand) yang langsung
// muncul sebagai pilihan di form booking dan katalog.
// Kursor bear aktif di halaman ini lewat HomeStyle.css (aturan global).

const INPUT = 'search-input w-full px-4 py-2.5 rounded-2xl';
const TIPE_LAYANAN = ['Grooming', 'Pet Hotel', 'Vaksinasi', 'Konsultasi'];
const TIPE_KANDANG = ['Standar', 'Deluxe', 'VIP', 'Suite'];
const STATUS_KANDANG = ['tersedia', 'terisi', 'perawatan'];

function Field({ label, children }) {
    return (
        <label className="block">
            <span className="text-sm font-semibold">{label}</span>
            <div className="mt-1">{children}</div>
        </label>
    );
}

function Seksi({ id, judul, sub, children }) {
    return (
        <section id={id} className="mt-10">
            <h3 className="font-display text-2xl font-bold">{judul}</h3>
            <p className="mt-1 text-muted text-sm">{sub}</p>
            <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_1.25fr] items-start">{children}</div>
        </section>
    );
}

function Daftar({ kosong, children }) {
    return (
        <div className="card p-5">
            <ul className="divide-y-[1.5px] divide-[var(--line)] max-h-96 overflow-y-auto pr-1">
                {children}
            </ul>
            {kosong && <p className="text-muted text-sm">Belum ada data.</p>}
        </div>
    );
}

function Baris({ judul, meta, onDelete }) {
    return (
        <li className="py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
                <p className="font-semibold truncate">{judul}</p>
                {meta && <p className="text-sm text-muted truncate">{meta}</p>}
            </div>
            <button type="button" className="btn-outline btn-sm shrink-0"
                onClick={() => { if (window.confirm(`Hapus "${judul}"?`)) onDelete(); }}>Hapus</button>
        </li>
    );
}

/* ============ form dokter (veterinarians, kolom Tabel.sql) ============ */
function FormDokter() {
    const booking = useBooking();
    const toast = useToast();
    const [f, setF] = useState({ nama_dokter: '', no_str: '', no_telepon: '' });
    const [err, setErr] = useState('');
    const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
    async function submit(e) {
        e.preventDefault();
        if (f.nama_dokter.trim().length < 3) return setErr('Nama dokter minimal 3 karakter.');
        if (f.no_str.trim().length < 3) return setErr('No. STR wajib diisi (kolom unik di database).');
        if (booking.VETS.some((d) => (d.no_str || '').toLowerCase() === f.no_str.trim().toLowerCase()))
            return setErr('No. STR itu sudah dipakai dokter lain.');
        const r = await booking.addVet({
            nama_dokter: f.nama_dokter.trim(), no_str: f.no_str.trim(), no_telepon: f.no_telepon,
        });
        if (!r) return;
        setF({ nama_dokter: '', no_str: '', no_telepon: '' });
        toast('Dokter ditambahkan');
    }
    return (
        <>
            <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
                {err && <p className="error-text">{err}</p>}
                <Field label="Nama dokter *"><input className={INPUT} value={f.nama_dokter} onChange={set('nama_dokter')} placeholder="Drh. Nama Dokter" /></Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="No. STR *"><input className={INPUT} value={f.no_str} onChange={set('no_str')} placeholder="STR021" /></Field>
                    <Field label="No. telepon"><input className={INPUT} value={f.no_telepon} onChange={set('no_telepon')} placeholder="081300000021" /></Field>
                </div>
                <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah dokter</button>
            </form>
            <Daftar kosong={booking.VETS.length === 0}>
                {booking.VETS.map((d) => (
                    <Baris key={d.id_dokter} judul={d.nama_dokter}
                        meta={[d.no_str, d.no_telepon].filter(Boolean).join(' · ')}
                        onDelete={() => booking.deleteVet(d.id_dokter)} />
                ))}
            </Daftar>
        </>
    );
}

/* ================= form layanan (services) ================= */
function FormLayanan() {
    const booking = useBooking();
    const toast = useToast();
    const [f, setF] = useState({ nama_layanan: '', tipe_layanan: 'Grooming', harga_layanan: '', durasi_menit: '' });
    const [err, setErr] = useState('');
    const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
    async function submit(e) {
        e.preventDefault();
        if (f.nama_layanan.trim().length < 3) return setErr('Nama layanan minimal 3 karakter.');
        if (!(Number(f.harga_layanan) > 0)) return setErr('Harga harus lebih dari 0.');
        const r = await booking.addService({
            nama_layanan: f.nama_layanan.trim(), tipe_layanan: f.tipe_layanan,
            harga_layanan: Number(f.harga_layanan),
            durasi_menit: f.durasi_menit === '' ? null : Number(f.durasi_menit),
        });
        if (!r) return;
        setF({ nama_layanan: '', tipe_layanan: 'Grooming', harga_layanan: '', durasi_menit: '' });
        toast('Layanan ditambahkan');
    }
    return (
        <>
            <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
                {err && <p className="error-text">{err}</p>}
                <Field label="Nama layanan *"><input className={INPUT} value={f.nama_layanan} onChange={set('nama_layanan')} placeholder="Grooming Premium" /></Field>
                <Field label="Tipe layanan">
                    <select className={INPUT} value={f.tipe_layanan} onChange={set('tipe_layanan')}>
                        {TIPE_LAYANAN.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                </Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Harga (Rp) *"><input className={INPUT} type="number" min="0" value={f.harga_layanan} onChange={set('harga_layanan')} placeholder="75000" /></Field>
                    <Field label="Durasi (menit)"><input className={INPUT} type="number" min="0" value={f.durasi_menit} onChange={set('durasi_menit')} placeholder="60" /></Field>
                </div>
                <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah layanan</button>
            </form>
            <Daftar kosong={booking.SERVICES.length === 0}>
                {booking.SERVICES.map((s) => (
                    <Baris key={s.id_service} judul={s.nama_layanan}
                        meta={`${s.tipe_layanan} · ${rp(s.harga_layanan)}${s.durasi_menit ? ` · ±${s.durasi_menit} menit` : ''}`}
                        onDelete={() => booking.deleteService(s.id_service)} />
                ))}
            </Daftar>
        </>
    );
}

/* ================= form cabang (branches) ================= */
function FormCabang() {
    const booking = useBooking();
    const toast = useToast();
    const [f, setF] = useState({ nama_cabang: '', kota: '', alamat: '', no_telepon: '', kapasitas_kandang: '' });
    const [err, setErr] = useState('');
    const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
    async function submit(e) {
        e.preventDefault();
        if (f.nama_cabang.trim().length < 3) return setErr('Nama cabang minimal 3 karakter.');
        const r = await booking.addBranch({
            nama_cabang: f.nama_cabang.trim(), kota: f.kota, alamat: f.alamat,
            no_telepon: f.no_telepon,
            kapasitas_kandang: f.kapasitas_kandang === '' ? null : Number(f.kapasitas_kandang),
        });
        if (!r) return;
        setF({ nama_cabang: '', kota: '', alamat: '', no_telepon: '', kapasitas_kandang: '' });
        toast('Cabang ditambahkan');
    }
    return (
        <>
            <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
                {err && <p className="error-text">{err}</p>}
                <Field label="Nama cabang *"><input className={INPUT} value={f.nama_cabang} onChange={set('nama_cabang')} placeholder="PawCare Medan 4" /></Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Kota"><input className={INPUT} value={f.kota} onChange={set('kota')} placeholder="Medan" /></Field>
                    <Field label="No. telepon"><input className={INPUT} value={f.no_telepon} onChange={set('no_telepon')} placeholder="061111114" /></Field>
                </div>
                <Field label="Alamat"><input className={INPUT} value={f.alamat} onChange={set('alamat')} placeholder="Jl. Contoh No. 1" /></Field>
                <Field label="Kapasitas kandang"><input className={INPUT} type="number" min="0" value={f.kapasitas_kandang} onChange={set('kapasitas_kandang')} placeholder="10" /></Field>
                <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah cabang</button>
            </form>
            <Daftar kosong={booking.BRANCHES.length === 0}>
                {booking.BRANCHES.map((b) => (
                    <Baris key={b.id_branch} judul={b.nama_cabang}
                        meta={[b.kota, b.alamat, b.no_telepon, b.kapasitas_kandang != null ? `kapasitas ${b.kapasitas_kandang}` : null].filter(Boolean).join(' · ')}
                        onDelete={() => booking.deleteBranch(b.id_branch)} />
                ))}
            </Daftar>
        </>
    );
}

/* ================= form kennel (kennels) ================= */
function FormKennel() {
    const booking = useBooking();
    const toast = useToast();
    const [f, setF] = useState({ branch_id: '', nama_kandang: '', tipe_kandang: 'Kucing', status: 'tersedia' });
    const [err, setErr] = useState('');
    const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
    async function submit(e) {
        e.preventDefault();
        if (!f.branch_id) return setErr('Pilih cabang dulu.');
        if (f.nama_kandang.trim().length < 2) return setErr('Nomor kandang minimal 2 karakter.');
        const r = await booking.addKennel({
            branch_id: Number(f.branch_id), nama_kandang: f.nama_kandang.trim(),
            tipe_kandang: f.tipe_kandang, status: f.status,
        });
        if (!r) return;
        setF({ branch_id: '', nama_kandang: '', tipe_kandang: 'Kucing', status: 'tersedia' });
        toast('Kennel ditambahkan');
    }
    return (
        <>
            <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
                {err && <p className="error-text">{err}</p>}
                <Field label="Cabang *">
                    <select className={INPUT} value={f.branch_id} onChange={set('branch_id')}>
                        <option value="">— Pilih cabang —</option>
                        {booking.BRANCHES.map((b) => <option key={b.id_branch} value={b.id_branch}>{b.nama_cabang} ({b.kota})</option>)}
                    </select>
                </Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Nomor kandang *"><input className={INPUT} value={f.nama_kandang} onChange={set('nama_kandang')} placeholder="K021" /></Field>
                    <Field label="Tipe kandang">
                        <select className={INPUT} value={f.tipe_kandang} onChange={set('tipe_kandang')}>
                            {['Kucing', 'Anjing', 'Kelinci', 'Burung', ...TIPE_KANDANG].map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </Field>
                </div>
                <Field label="Status kandang">
                    <select className={INPUT} value={f.status} onChange={set('status')}>
                        {STATUS_KANDANG.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                </Field>
                <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah kennel</button>
            </form>
            <Daftar kosong={booking.KENNELS.length === 0}>
                {booking.KENNELS.map((k) => (
                    <Baris key={k.id_kennel} judul={k.nomor_kandang || k.nama_kandang}
                        meta={[booking.branchById(k.branch_id)?.nama_cabang, k.tipe_kandang, k.status_kandang].filter(Boolean).join(' · ')}
                        onDelete={() => booking.deleteKennel(k.id_kennel)} />
                ))}
            </Daftar>
        </>
    );
}

/* ================= form produk (products + product_variants) ================= */
function FormProduk() {
    const shop = useShop();
    const toast = useToast();
    const [f, setF] = useState({
        nama_produk: '', category_id: '', brand_id: '', deskripsi: '', aturan_dosis_pakai: '',
        nama_varian: 'Standard', sku: '', harga: '', stok: '',
        tanggal_kadaluarsa: '', berat_gram: ''
    });
    const [err, setErr] = useState('');
    const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
    async function submit(e) {
        e.preventDefault();
        if (f.nama_produk.trim().length < 3) return setErr('Nama produk minimal 3 karakter.');
        if (!f.category_id || !f.brand_id) return setErr('Kategori dan brand wajib dipilih (di database kolomnya NOT NULL).');
        if (f.sku.trim().length < 3) return setErr('SKU wajib diisi (unik, di database kolomnya NOT NULL).');
        if (shop.PRODUCTS.some((p) => (p.variant.sku || '').toLowerCase() === f.sku.trim().toLowerCase())) return setErr('SKU itu sudah dipakai produk lain.');
        if (!(Number(f.harga) > 0)) return setErr('Harga varian harus lebih dari 0.');
        const r = await shop.addProduct({
            nama_produk: f.nama_produk.trim(),
            category_id: f.category_id ? Number(f.category_id) : null,
            brand_id: f.brand_id ? Number(f.brand_id) : null,
            deskripsi: f.deskripsi, aturan_dosis_pakai: f.aturan_dosis_pakai,
            nama_varian: f.nama_varian, sku: f.sku,
            harga: Number(f.harga), stok: Number(f.stok) || 0,
        });
        if (!r) return;
        setF({ nama_produk: '', category_id: '', brand_id: '', deskripsi: '', aturan_dosis_pakai: '', nama_varian: 'Standard', sku: '', harga: '', stok: '' });
        toast('Produk ditambahkan ke katalog');
    }
    return (
        <>
            <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
                {err && <p className="error-text">{err}</p>}
                <Field label="Nama produk *"><input className={INPUT} value={f.nama_produk} onChange={set('nama_produk')} placeholder="Royal Canin Kitten" /></Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Kategori *">
                        <select className={INPUT} value={f.category_id} onChange={set('category_id')}>
                            <option value="">— Pilih kategori —</option>
                            {shop.categories.map((c) => <option key={c.id_category} value={c.id_category}>{c.nama_kategori}</option>)}
                        </select>
                    </Field>
                    <Field label="Brand *">
                        <select className={INPUT} value={f.brand_id} onChange={set('brand_id')}>
                            <option value="">— Pilih brand —</option>
                            {shop.brands.map((b) => <option key={b.id_brand} value={b.id_brand}>{b.nama_brand}</option>)}
                        </select>
                    </Field>
                </div>
                <Field label="Deskripsi"><input className={INPUT} value={f.deskripsi} onChange={set('deskripsi')} placeholder="Deskripsi singkat produk" /></Field>
                <Field label="Aturan pakai / dosis"><input className={INPUT} value={f.aturan_dosis_pakai} onChange={set('aturan_dosis_pakai')} placeholder="2x sehari (boleh kosong)" /></Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Nama varian"><input className={INPUT} value={f.nama_varian} onChange={set('nama_varian')} placeholder="400 gram" /></Field>
                    <Field label="SKU *"><input className={INPUT} value={f.sku} onChange={set('sku')} placeholder="RC-KIT-400" /></Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Harga varian (Rp) *"><input className={INPUT} type="number" min="0" value={f.harga} onChange={set('harga')} placeholder="85000" /></Field>
                    <Field label="Stok awal"><input className={INPUT} type="number" min="0" value={f.stok} onChange={set('stok')} placeholder="20" /></Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Tanggal kadaluarsa"><input className={INPUT} type="date" value={f.tanggal_kadaluarsa} onChange={set('tanggal_kadaluarsa')} /></Field>
                    <Field label="Berat (gram)"><input className={INPUT} type="number" min="0" value={f.berat_gram} onChange={set('berat_gram')} placeholder="400" /></Field>
                </div>
                <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah produk</button>
            </form>
            <Daftar kosong={shop.PRODUCTS.length === 0}>
                {shop.PRODUCTS.map((p) => (
                    <Baris key={p.id} judul={p.nama_produk}
                        meta={[p.nama_kategori, p.nama_brand, rp(p.price), `stok ${shop.stockOf(p.id)}`].filter(Boolean).join(' · ')}
                        onDelete={() => shop.deleteProduct(p.id)} />
                ))}
            </Daftar>
        </>
    );
}

function FormRekamMedis() {
    const booking = useBooking();
    const pets = usePets();
    const toast = useToast();
    const kosong = { pet_id: '', booking_id: '', dokter_id: '', diagnosis: '', resep_obat: '', tindakan: '', record_date: '' };
    const [f, setF] = useState(kosong);
    const [err, setErr] = useState('');
    const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
    const bookingHewan = booking.bookings.filter((b) => String(b.pet_id) === String(f.pet_id));
    async function submit(e) {
        e.preventDefault();
        if (!f.pet_id) return setErr('Pilih hewan dulu.');
        if (!f.dokter_id) return setErr('Pilih dokter (wajib di database).');
        const r = await booking.addMedrec({
            pet_id: Number(f.pet_id), booking_id: f.booking_id ? Number(f.booking_id) : null,
            dokter_id: Number(f.dokter_id), diagnosis: f.diagnosis.trim(),
            resep_obat: f.resep_obat.trim(), tindakan: f.tindakan.trim(), record_date: f.record_date,
        });
        if (!r) return;
        setF(kosong);
        toast('Rekam medis ditambahkan');
    }
    const daftar = [...booking.medrecs].reverse();
    return (
        <>
            <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
                {err && <p className="error-text">{err}</p>}
                <Field label="Hewan *">
                    <select className={INPUT} value={f.pet_id} onChange={(e) => { setF({ ...f, pet_id: e.target.value, booking_id: '' }); setErr(''); }}>
                        <option value="">— Pilih hewan —</option>
                        {pets.pets.map((p) => <option key={p.id_pet} value={p.id_pet}>{p.nama_hewan} ({p.jenis_hewan}) · pemilik #{p.user_id}</option>)}
                    </select>
                </Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Dokter *">
                        <select className={INPUT} value={f.dokter_id} onChange={set('dokter_id')}>
                            <option value="">— Pilih dokter —</option>
                            {booking.VETS.map((d) => <option key={d.id_dokter} value={d.id_dokter}>{d.nama_dokter}</option>)}
                        </select>
                    </Field>
                    <Field label="Booking terkait">
                        <select className={INPUT} value={f.booking_id} onChange={set('booking_id')} disabled={!f.pet_id}>
                            <option value="">— Tanpa booking —</option>
                            {bookingHewan.map((b) => <option key={b.id_booking} value={b.id_booking}>{b.booking_code}</option>)}
                        </select>
                    </Field>
                </div>
                <Field label="Diagnosis"><input className={INPUT} value={f.diagnosis} onChange={set('diagnosis')} placeholder="Kondisi sehat" /></Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Resep obat"><input className={INPUT} value={f.resep_obat} onChange={set('resep_obat')} placeholder="Vitamin bulu" /></Field>
                    <Field label="Tindakan"><input className={INPUT} value={f.tindakan} onChange={set('tindakan')} placeholder="Pemeriksaan umum" /></Field>
                </div>
                <Field label="Tanggal & jam pemeriksaan (kosong = sekarang)"><input className={INPUT} type="datetime-local" value={f.record_date} onChange={set('record_date')} /></Field>
                <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah rekam medis</button>
            </form>
            <Daftar kosong={daftar.length === 0}>
                {daftar.map((m) => (
                    <Baris key={m.id_medical_record}
                        judul={`${pets.petById(m.pet_id)?.nama_hewan || 'Hewan #' + m.pet_id} — ${m.diagnosis || 'menunggu pemeriksaan'}`}
                        meta={[booking.vetById(m.dokter_id)?.nama_dokter, m.tindakan, m.record_date].filter(Boolean).join(' · ')}
                        onDelete={() => booking.deleteMedrec(m.id_medical_record)} />
                ))}
            </Daftar>
        </>
    );
}

/* ================= kategori & brand ================= */
function FormKategoriBrand() {
    const shop = useShop();
    const toast = useToast();
    const [kat, setKat] = useState('');
    const [brd, setBrd] = useState('');
    async function tambahKat(e) {
        e.preventDefault();
        if (kat.trim().length < 2) return;
        const r = await shop.addCategory(kat.trim());
        if (r) { setKat(''); toast('Kategori ditambahkan'); }
    }
    async function tambahBrd(e) {
        e.preventDefault();
        if (brd.trim().length < 2) return;
        const r = await shop.addBrand(brd.trim());
        if (r) { setBrd(''); toast('Brand ditambahkan'); }
    }
    const chip = (label, onDelete) => (
        <span key={label} className="tag inline-flex items-center gap-2">
            {label}
            <button type="button" aria-label={`Hapus ${label}`} className="font-bold"
                onClick={() => { if (window.confirm(`Hapus "${label}"?`)) onDelete(); }}>×</button>
        </span>
    );
    return (
        <div className="card p-5 sm:p-6 lg:col-span-2">
            <div className="grid gap-6 md:grid-cols-2">
                <div>
                    <form className="flex gap-2" onSubmit={tambahKat}>
                        <input className={INPUT} value={kat} onChange={(e) => setKat(e.target.value)} placeholder="Nama kategori baru" />
                        <button type="submit" className="btn-primary px-4 py-2.5 rounded-full font-bold shrink-0">+ Kategori</button>
                    </form>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {shop.categories.map((c) => chip(c.nama_kategori, () => shop.deleteCategory(c.id_category)))}
                    </div>
                </div>
                <div>
                    <form className="flex gap-2" onSubmit={tambahBrd}>
                        <input className={INPUT} value={brd} onChange={(e) => setBrd(e.target.value)} placeholder="Nama brand baru" />
                        <button type="submit" className="btn-primary px-4 py-2.5 rounded-full font-bold shrink-0">+ Brand</button>
                    </form>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {shop.brands.map((b) => chip(b.nama_brand, () => shop.deleteBrand(b.id_brand)))}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ================= halaman admin ================= */
function Admin() {
    const shop = useShop();
    const booking = useBooking();
    const pets = usePets();
    const auth = useAuth();

    if (!auth.user) return <Navigate to="/account" replace />;
    if (auth.user.user_privilege !== 'admin') return <Forbidden />;

    const bookings = [...booking.bookings].sort((a, b) => String(b.booking_time).localeCompare(String(a.booking_time)));
    const lompat = (id) => document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth' });

    return (
        <div className="bg-page text-ink font-body ContentWrapper">
            <BannerTop />
            <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 pb-16">
                <h1 className="font-display text-3xl sm:text-4xl font-bold">Panel Admin</h1>
                <p className="mt-1 text-muted">Halo, {auth.user.nama_lengkap}. Ringkasan data PawCare dari Tabel.sql.</p>
                <p className="mt-1 text-sm">
                    <span className="tag">{auth.dbOk ? 'Tersambung ke Supabase — data tersimpan di database' : 'Mode lokal — data tersimpan di browser ini'}</span>
                </p>

                <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        ['Pengguna', auth.users.length],
                        ['Hewan terdaftar', pets.pets.length],
                        ['Booking layanan', booking.bookings.length],
                        ['Pesanan produk', shop.orders.length],
                    ].map(([label, n]) => (
                        <div key={label} className="card p-5">
                            <p className="font-display text-3xl font-bold text-brand-strong">{n}</p>
                            <p className="text-sm text-muted mt-1">{label}</p>
                        </div>
                    ))}
                </div>

                <h2 className="font-display text-2xl font-bold mt-10">Kelola data master</h2>
                <p className="mt-1 text-muted">Data yang ditambah di sini langsung muncul sebagai pilihan di form booking dan katalog toko.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                    {[['adm-dokter', 'Dokter'], ['adm-layanan', 'Layanan'], ['adm-cabang', 'Cabang'], ['adm-kennel', 'Kennel'], ['adm-produk', 'Produk'], ['adm-katbrand', 'Kategori & Brand'], ['adm-medrec', 'Rekam medis']].map(([id, label]) => (
                        <button key={id} type="button" className="btn-ghost px-4 py-2 rounded-full font-bold text-sm" onClick={() => lompat(id)}>{label}</button>
                    ))}
                </div>

                <Seksi id="adm-dokter" judul="Dokter hewan (veterinarians)" sub="Muncul di tab Dokter dan pilihan dokter pada form booking Vet.">
                    <FormDokter />
                </Seksi>

                <Seksi id="adm-layanan" judul="Layanan (services)" sub="Muncul sebagai paket di halaman Grooming dan pilihan layanan di Vet.">
                    <FormLayanan />
                </Seksi>

                <Seksi id="adm-cabang" judul="Cabang (branches)" sub="Muncul sebagai pilihan cabang di semua form booking.">
                    <FormCabang />
                </Seksi>

                <Seksi id="adm-kennel" judul="Kennel (kennels)" sub="Muncul sebagai pilihan kandang untuk booking Pet Hotel, disaring per cabang dan status tersedia.">
                    <FormKennel />
                </Seksi>

                <Seksi id="adm-produk" judul="Produk (products + product_variants)" sub="Produk baru langsung tampil di katalog halaman utama lengkap dengan harga dan stok variannya.">
                    <FormProduk />
                </Seksi>

                <Seksi id="adm-katbrand" judul="Kategori & brand" sub="Pilihan untuk form produk di atas. Kategori/brand yang masih dipakai produk tidak bisa dihapus dari database.">
                    <FormKategoriBrand />
                </Seksi>

                <Seksi id="adm-medrec" judul="Rekam medis (pet_medical_records)" sub="Diisi dokter/admin setelah pemeriksaan.">
                    <FormRekamMedis />
                </Seksi>

                <h2 className="font-display text-2xl font-bold mt-12">Semua booking (service_bookings)</h2>
                <div className="mt-4 overflow-x-auto card">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left border-b-[1.5px] border-line">
                                <th className="p-3">Kode</th><th className="p-3">Pemilik</th><th className="p-3">Hewan</th>
                                <th className="p-3">Layanan</th><th className="p-3">Dokter</th><th className="p-3">Cabang</th><th className="p-3">Waktu</th>
                                <th className="p-3">Total</th><th className="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((b) => (
                                <tr key={b.id_booking} className="border-b-[1.5px] border-line">
                                    <td className="p-3 font-semibold">{b.booking_code}</td>
                                    <td className="p-3">{auth.userById(b.user_id)?.nama_lengkap || b.user_id}</td>
                                    <td className="p-3">{pets.petById(b.pet_id)?.nama_hewan || '-'}</td>
                                    <td className="p-3">{booking.serviceById(b.service_id)?.nama_layanan || b.service_id}</td>
                                    <td className="p-3">{b.dokter_id ? (booking.vetById(b.dokter_id)?.nama_dokter || b.dokter_id) : '—'}</td>
                                    <td className="p-3">{booking.branchById(b.branch_id)?.nama_cabang || b.branch_id}</td>
                                    <td className="p-3">{String(b.booking_time).replace('T', ' ')}</td>
                                    <td className="p-3">{rp(b.total_biaya)}</td>
                                    <td className="p-3"><span className="tag">{b.status_booking}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <h2 className="font-display text-2xl font-bold mt-10">Semua pesanan (orders)</h2>
                <div className="mt-4 overflow-x-auto card">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left border-b-[1.5px] border-line">
                                <th className="p-3">ID</th><th className="p-3">Pembeli</th><th className="p-3">Tanggal</th>
                                <th className="p-3">Item</th><th className="p-3">Total</th><th className="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shop.orders.map((o) => (
                                <tr key={o.id_order} className="border-b-[1.5px] border-line">
                                    <td className="p-3 font-semibold">{o.id_order}</td>
                                    <td className="p-3">{o.buyer?.nama_lengkap || auth.userById(o.user_id)?.nama_lengkap || o.user_id}</td>
                                    <td className="p-3">{new Date(o.tanggal_order).toLocaleString('id-ID')}</td>
                                    <td className="p-3">{o.details.map((d) => `${d.nama_produk} ×${d.jumlah}`).join(', ')}</td>
                                    <td className="p-3">{rp(o.total_harga)}</td>
                                    <td className="p-3"><span className="tag">{o.status_order}</span></td>
                                </tr>
                            ))}
                            {shop.orders.length === 0 && (
                                <tr><td className="p-3 text-muted" colSpan="6">Belum ada pesanan dari toko. Checkout pertama akan muncul di sini.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
            <BannerBottom />
        </div>
    )
}
export default Admin
