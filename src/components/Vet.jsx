import './css/HomeStyle.css'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import { useShop } from '../logic/shop.jsx'
import { useBooking } from '../logic/booking.jsx'
import { usePets } from '../logic/pets.jsx'
import { useAuth } from '../logic/auth.jsx'
import { useToast } from '../logic/toast.jsx'
import { rp, JAM, tanggalLokal, PET_KOSONG, petPayload } from '../logic/utils.js'
import PetFields from './PetFields'

/* Port penuh Vet.js (dulu 454 baris DOM) ke React.
   Booking mengikuti tabel service_bookings; dokter dari veterinarians,
   cabang dari branches, kennel dari kennels, layanan dari services. */
const K = {
    grid: 'mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 items-stretch',
    h2: 'font-display text-2xl sm:text-3xl font-bold',
    sub: 'mt-1 text-muted',
    card: 'card flex h-full flex-col hover:transform-none!',
    panel: 'card p-6 hover:transform-none!',
    garis: 'border-t-[1.5px] border-line',
    input: 'search-input w-full px-4 py-2.5 rounded-2xl select-text aria-invalid:border-(--brand-strong)!',
    btnGhost: 'w-full cursor-pointer rounded-full border-[1.5px] border-brand-strong bg-transparent px-6 py-3 font-bold text-brand-strong hover:bg-(--tint-1)',
    btnKecil: 'cursor-pointer rounded-full border-[1.5px] border-brand-strong bg-transparent px-5 py-2.5 font-bold text-brand-strong hover:bg-(--tint-1)',
    btnMain: 'mt-5 w-full cursor-pointer rounded-full bg-brand px-6 py-3 font-bold text-on-brand',
    total: 'mt-2 rounded-2xl bg-(--tint-1) px-4 py-3 font-bold',
    star: 'font-extrabold text-[#E39A1F]',
    tabOn: 'bg-(--bg) text-brand-strong',
    tabOff: 'text-ink opacity-70 hover:opacity-100',
};
const TABS = [['dokter', 'Dokter'], ['layanan', 'Layanan klinik'], ['booking', 'Booking'], ['ulasan', 'Ulasan'], ['riwayat', 'Riwayat saya']];

function Field({ id, label, error, children }) {
    return (
        <div className="field">
            <label htmlFor={id} className="field-label">{label}</label>
            {children}
            <p className="pesan-error min-h-5 text-sm text-brand-strong">{error || ''}</p>
        </div>
    );
}

function Kartu({ label, judul, deskripsi, tengah, tombol, onKlik }) {
    return (
        <article className={K.card}>
            <div className="flex-1 p-6">
                <span className="tag">{label}</span>
                <h3 className="mt-3 font-display text-xl font-semibold">{judul}</h3>
                <p className="mt-1 text-sm text-muted">{deskripsi}</p>
            </div>
            <div className={`px-6 py-4 ${K.garis}`}>{tengah}</div>
            <div className={`p-6 ${K.garis}`}>
                <button type="button" className={K.btnGhost} onClick={onKlik}>{tombol}</button>
            </div>
        </article>
    );
}

function Vet() {
    const booking = useBooking();
    const auth = useAuth();
    const location = useLocation();
    const dariHash = () => {
        const h = location.hash.replace('#', '');
        return TABS.some((t) => t[0] === h) ? h : 'dokter';
    };
    const [tab, setTab] = useState(dariHash);
    useEffect(() => { setTab(dariHash()); }, [location.hash]); // eslint-disable-line react-hooks/exhaustive-deps
    const [pilihan, setPilihan] = useState({});

    const layananKlinik = booking.SERVICES.filter((s) => s.tipe_layanan !== 'Grooming');

    function bukaTab(nama, naik = false) {
        setTab(nama);
        window.history.replaceState(null, '', '#' + nama);
        if (naik) document.getElementById('view')?.scrollIntoView({ behavior: 'smooth' });
    }

    function rate(type, id) {
        const r = booking.reviews.filter((x) => x.target_type === type && x.target_id === id);
        if (!r.length) return <span className="text-sm text-muted">Belum ada ulasan</span>;
        const a = (r.reduce((s, x) => s + x.rating, 0) / r.length).toFixed(1);
        return <><span className={K.star}>★ {a}</span> <span className="text-sm text-muted">({r.length} ulasan)</span></>;
    }
    const targetNama = (r) => r.target_type === 'doctor'
        ? booking.vetById(r.target_id)?.nama_dokter
        : booking.serviceById(r.target_id)?.nama_layanan;

    function bannerLogin(teks) {
        if (auth.user) return null;
        return <div className="sub-banner mt-4 max-w-xl">{teks} <Link to="/account" className="back-link">Masuk atau buat akun</Link></div>;
    }

    return (
        <div className="bg-page text-ink font-body ContentWrapper">
            <BannerTop />
            <main>
                <section className="bg-(--tint-1)">
                    <div className="max-w-6xl mx-auto px-4 sm:px-5 pt-10 sm:pt-14 text-center md:text-left">
                        <h1 className="font-display text-3xl sm:text-5xl font-bold">Dokter Hewan</h1>
                        <p className="mt-2 max-w-xl mx-auto md:mx-0 text-muted">Konsultasi, vaksinasi, dan pet hotel bersama dokter
                            hewan berpengalaman, di cabang terdekat.</p>
                        <p className="mt-3 text-sm font-semibold text-muted">Senin - Sabtu, 08:00 - 20:00 (libur nasional tutup)
                        </p>
                        <nav id="tabs" className="mt-8 flex gap-1 overflow-x-auto text-left" role="tablist" aria-label="Menu dokter">
                            {TABS.map(([k, l]) => (
                                <button key={k} role="tab" aria-selected={String(k === tab)} onClick={() => bukaTab(k)}
                                    className={`px-4 py-2.5 font-bold whitespace-nowrap rounded-t-xl cursor-pointer ${k === tab ? K.tabOn : K.tabOff}`}>{l}</button>
                            ))}
                        </nav>
                    </div>
                </section>
                <section className="max-w-6xl mx-auto px-4 sm:px-5 pt-10 pb-16">
                    <div id="view">
                        {tab === 'dokter' && (
                            <>
                                <h2 className={K.h2}>Dokter hewan</h2>
                                <p className={K.sub}>Pilih dokter, lalu lanjut booking jadwal.</p>
                                <div className={K.grid}>
                                    {booking.VETS.map((d) => (
                                        <Kartu key={d.id_dokter} label={d.no_str} judul={d.nama_dokter}
                                            deskripsi={'Telp: ' + d.no_telepon}
                                            tengah={rate('doctor', d.id_dokter)}
                                            tombol="Booking dokter ini"
                                            onKlik={() => {
                                                const konsul = booking.SERVICES.find((s) => s.tipe_layanan === 'Konsultasi');
                                                setPilihan({ service: konsul?.id_service, dokter: d.id_dokter });
                                                bukaTab('booking', true);
                                            }} />
                                    ))}
                                </div>
                            </>
                        )}

                        {tab === 'layanan' && (
                            <>
                                <h2 className={K.h2}>Layanan klinik</h2>
                                <p className={K.sub}>Grooming ada di halaman <Link to="/layanan" className="back-link">Layanan</Link>.</p>
                                <div className={K.grid}>
                                    {layananKlinik.map((s) => (
                                        <Kartu key={s.id_service} label={s.tipe_layanan} judul={s.nama_layanan}
                                            deskripsi={s.tipe_layanan === 'Pet Hotel' ? 'Harga per malam, kennel bersih dengan pengawasan harian.' : `Durasi ±${s.durasi_menit} menit.`}
                                            tengah={<><p className="font-display text-3xl font-bold text-brand-strong">{rp(s.harga_layanan)}</p><div className="mt-1">{rate('service', s.id_service)}</div></>}
                                            tombol="Pilih layanan"
                                            onKlik={() => { setPilihan({ service: s.id_service }); bukaTab('booking', true); }} />
                                    ))}
                                </div>
                            </>
                        )}

                        {tab === 'booking' && (
                            <BookingForm pilihan={pilihan} clearPilihan={() => setPilihan({})}
                                bannerLogin={bannerLogin} selesai={() => bukaTab('riwayat', true)} />
                        )}

                        {tab === 'ulasan' && (
                            <UlasanView targetNama={targetNama} bannerLogin={bannerLogin} />
                        )}

                        {tab === 'riwayat' && (
                            <RiwayatView />
                        )}
                    </div>
                </section>
            </main>

            <footer className="text-center py-8 px-4 text-sm text-muted border-t-[1.5px] border-line">
                <div className="mb-2 flex flex-wrap justify-center gap-4 font-semibold">
                    <Link to="/">Beranda</Link><Link to="/layanan">Layanan</Link><Link to="/vet">Dokter</Link><Link to="/troli">Troli</Link><Link to="/account">Akun</Link>
                </div>
                © 2026 <span className="font-display font-semibold text-brand-strong">PawCare</span>
            </footer>

            <BannerBottom />
        </div>
    )
}

/* ================= FORM BOOKING KLINIK ================= */
function BookingForm({ pilihan, clearPilihan, bannerLogin, selesai }) {
    const booking = useBooking();
    const pets = usePets();
    const auth = useAuth();
    const toast = useToast();
    const hariIni = tanggalLokal();
    const layananKlinik = booking.SERVICES.filter((s) => s.tipe_layanan !== 'Grooming');
    const [petSel, setPetSel] = useState('');
    const [petForm, setPetForm] = useState(PET_KOSONG);
    const [svcId, setSvcId] = useState(pilihan.service ? String(pilihan.service) : '');
    const [branchId, setBranchId] = useState('');
    const [dokterId, setDokterId] = useState(pilihan.dokter ? String(pilihan.dokter) : '');
    const [kennelId, setKennelId] = useState('');
    const [ci, setCi] = useState('');
    const [co, setCo] = useState('');
    const [bt, setBt] = useState('');
    const [jm, setJm] = useState('');
    const [errors, setErrors] = useState({});
    useEffect(() => { clearPilihan(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const service = booking.serviceById(svcId);
    const isHotel = service?.tipe_layanan === 'Pet Hotel';
    const needsDokter = service && (service.tipe_layanan === 'Konsultasi' || service.tipe_layanan === 'Vaksinasi');
    const petBaru = petSel === 'new' || (auth.user && pets.myPets.length === 0);
    const malam = ci && co ? Math.max(0, Math.round((new Date(co) - new Date(ci)) / 864e5)) : 0;
    const total = !service ? 0 : isHotel ? service.harga_layanan * malam : service.harga_layanan;
    const kennels = booking.KENNELS.filter((k) => k.branch_id === Number(branchId) && k.status_kandang === 'tersedia');
    const clear = (k) => setErrors((e) => ({ ...e, [k]: '' }));
    const inv = (k) => errors[k] ? 'true' : undefined;

    async function submit(e) {
        e.preventDefault();
        if (!auth.user) { toast('Masuk dulu untuk membuat booking'); return; }
        const er = {};
        if (petBaru) {
            if (petForm.nama_hewan.trim().length < 2) er.nama_hewan = 'Isi nama hewan.';
            if (!petForm.jenis_hewan) er.jenis_hewan = 'Pilih jenis hewan.';
            if (petForm.berat_kg !== '' && !(Number(petForm.berat_kg) >= 0 && Number(petForm.berat_kg) < 1000)) er.berat_kg = 'Berat tidak valid.';
        } else if (!petSel) er.pet = 'Pilih hewan.';
        if (!service) er.svc = 'Pilih layanan.';
        if (!branchId) er.br = 'Pilih cabang.';
        if (needsDokter && !dokterId) er.dr = 'Pilih dokter.';
        if (isHotel) {
            if (!kennelId) er.kn = 'Pilih kennel.';
            if (!ci) er.ci = 'Check-in wajib diisi.';
            else if (ci < hariIni) er.ci = 'Tanggal tidak boleh sudah lewat.';
            if (!co) er.co = 'Check-out wajib diisi.';
            else if (ci && co <= ci) er.co = 'Check-out harus setelah check-in.';
        } else if (service) {
            if (!bt) er.bt = 'Tanggal wajib diisi.';
            else if (bt < hariIni) er.bt = 'Tanggal tidak boleh sudah lewat.';
            if (!jm) er.jm = 'Pilih jam.';
            else if (bt && new Date(`${bt}T${jm}`) < new Date()) er.jm = 'Jam ini sudah lewat.';
        }
        setErrors(er);
        if (Object.keys(er).length) return;

        let petId = petSel;
        if (petBaru) {
            const p = await pets.addPet(petPayload(auth.user.id_user, petForm));
            if (!p) return;
            petId = p.id_pet;
        }
        const bk = await booking.addBooking({
            user_id: auth.user.id_user, pet_id: petId,
            service_id: service.id_service, branch_id: Number(branchId),
            kennel_id: isHotel ? Number(kennelId) : null,
            dokter_id: needsDokter ? Number(dokterId) : null,
            tindakan: service.nama_layanan,
            booking_time: isHotel ? `${ci}T09:00` : `${bt}T${jm}`,
            check_in_time: isHotel ? ci : null,
            check_out_time: isHotel ? co : null,
            total_biaya: total,
        });
        if (!bk) return;
        toast('Booking tersimpan');
        selesai();
    }

    return (
        <>
            <h2 className={K.h2}>Booking</h2>
            <p className={K.sub}>Pilih layanan, cabang, dan jadwal. Booking tercatat di Riwayat saya.</p>
            {bannerLogin('Kamu belum login. Booking butuh akun supaya tercatat atas nama hewanmu.')}

            <form id="bk" className="card form-card mt-5 max-w-xl p-5 sm:p-6 hover:transform-none!" noValidate onSubmit={submit}>
                <Field id="pet" label="Hewan" error={errors.pet}>
                    <select id="pet" className={K.input} value={petSel} aria-invalid={inv('pet')}
                        onChange={(e) => { setPetSel(e.target.value); clear('pet'); }}>
                        <option value="">-- Pilih --</option>
                        {pets.myPets.map((p) => <option key={p.id_pet} value={p.id_pet}>{p.nama_hewan} ({p.jenis_hewan})</option>)}
                        <option value="new">+ Tambah hewan baru</option>
                    </select>
                </Field>

                {petBaru && (
                    <div id="newpet">
                        <Field id="pn" label="Nama hewan" error={errors.pn}>
                            <input id="pn" type="text" className={K.input} value={namaBaru} aria-invalid={inv('pn')}
                                onChange={(e) => { setNamaBaru(e.target.value); clear('pn'); }} />
                        </Field>
                        <Field id="pj" label="Jenis hewan" error={errors.pj}>
                            <select id="pj" className={K.input} value={jenisBaru} aria-invalid={inv('pj')}
                                onChange={(e) => { setJenisBaru(e.target.value); clear('pj'); }}>
                                <option value="">-- Pilih --</option>
                                {JENIS_HEWAN.map((j) => <option key={j} value={j}>{j}</option>)}
                            </select>
                        </Field>
                    </div>
                )}

                <Field id="svc" label="Layanan" error={errors.svc}>
                    <select id="svc" className={K.input} value={svcId} aria-invalid={inv('svc')}
                        onChange={(e) => { setSvcId(e.target.value); clear('svc'); }}>
                        <option value="">-- Pilih --</option>
                        {layananKlinik.map((s) => <option key={s.id_service} value={s.id_service}>{s.nama_layanan} - {rp(s.harga_layanan)}</option>)}
                    </select>
                </Field>

                <Field id="br" label="Cabang" error={errors.br}>
                    <select id="br" className={K.input} value={branchId} aria-invalid={inv('br')}
                        onChange={(e) => { setBranchId(e.target.value); setKennelId(''); clear('br'); }}>
                        <option value="">-- Pilih --</option>
                        {booking.BRANCHES.map((b) => <option key={b.id_branch} value={b.id_branch}>{b.nama_cabang} ({b.kota})</option>)}
                    </select>
                </Field>

                {needsDokter && (
                    <div id="vetbox">
                        <Field id="dr" label="Dokter" error={errors.dr}>
                            <select id="dr" className={K.input} value={dokterId} aria-invalid={inv('dr')}
                                onChange={(e) => { setDokterId(e.target.value); clear('dr'); }}>
                                <option value="">-- Pilih --</option>
                                {booking.VETS.map((d) => <option key={d.id_dokter} value={d.id_dokter}>{d.nama_dokter} ({d.no_str})</option>)}
                            </select>
                        </Field>
                    </div>
                )}

                {isHotel && (
                    <div id="hotelbox">
                        <Field id="kn" label="Kennel" error={errors.kn}>
                            <select id="kn" className={K.input} value={kennelId} aria-invalid={inv('kn')}
                                onChange={(e) => { setKennelId(e.target.value); clear('kn'); }}>
                                <option value="">{branchId ? (kennels.length ? '-- Pilih --' : 'Belum ada kennel tersedia') : 'Pilih cabang dulu'}</option>
                                {kennels.map((k) => <option key={k.id_kennel} value={k.id_kennel}>{k.nomor_kandang} ({k.tipe_kandang})</option>)}
                            </select>
                        </Field>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                            <Field id="ci" label="Check-in" error={errors.ci}>
                                <input id="ci" type="date" min={hariIni} className={K.input} value={ci} aria-invalid={inv('ci')}
                                    onChange={(e) => { setCi(e.target.value); clear('ci'); }} />
                            </Field>
                            <Field id="co" label="Check-out" error={errors.co}>
                                <input id="co" type="date" min={hariIni} className={K.input} value={co} aria-invalid={inv('co')}
                                    onChange={(e) => { setCo(e.target.value); clear('co'); }} />
                            </Field>
                        </div>
                    </div>
                )}

                {service && !isHotel && (
                    <div id="waktubox" className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                        <Field id="bt" label="Tanggal" error={errors.bt}>
                            <input id="bt" type="date" min={hariIni} className={K.input} value={bt} aria-invalid={inv('bt')}
                                onChange={(e) => { setBt(e.target.value); clear('bt'); }} />
                        </Field>
                        <Field id="jm" label="Jam" error={errors.jm}>
                            <select id="jm" className={K.input} value={jm} aria-invalid={inv('jm')}
                                onChange={(e) => { setJm(e.target.value); clear('jm'); }}>
                                <option value="">-- Pilih --</option>
                                {JAM.map((j) => <option key={j} value={j}>{j}</option>)}
                            </select>
                        </Field>
                    </div>
                )}

                <div id="tot" className={K.total} aria-live="polite">
                    {!service ? 'Total: pilih layanan dulu'
                        : isHotel ? (malam ? `Total: ${rp(total)} · ${malam} malam` : 'Total: isi tanggal check-in dan check-out')
                            : `Total: ${rp(total)} · ${service.nama_layanan}`}
                </div>
                <button type="submit" className={K.btnMain}>Kirim booking</button>
            </form>
        </>
    );
}

/* ================= TAB ULASAN ================= */
function UlasanView({ targetNama, bannerLogin }) {
    const booking = useBooking();
    const auth = useAuth();
    const toast = useToast();
    const [rt, setRt] = useState('service');
    const [rid, setRid] = useState('');
    const [rr, setRr] = useState('5');
    const [rx, setRx] = useState('');
    const [error, setError] = useState('');
    const targets = rt === 'doctor' ? booking.VETS.map((d) => [d.id_dokter, d.nama_dokter])
        : booking.SERVICES.filter((s) => s.tipe_layanan !== 'Grooming').map((s) => [s.id_service, s.nama_layanan]);
    const rows = [...booking.reviews].reverse().filter((r) => targetNama(r));

    function submit(e) {
        e.preventDefault();
        if (!auth.user) return setError('Masuk dulu untuk menulis ulasan.');
        if (rx.trim().length < 5) return setError('Tulis ulasan minimal 5 karakter.');
        booking.addReview({
            target_type: rt, target_id: Number(rid || targets[0]?.[0]),
            user_id: auth.user.id_user, rating: Number(rr),
            ulasan: rx.trim(), tanggal_ulasan: tanggalLokal(),
        });
        setRx(''); setError('');
        toast('Ulasan terkirim');
    }

    return (
        <>
            <h2 className={K.h2}>Ulasan</h2>
            <p className={K.sub}>Ceritakan pengalamanmu dengan dokter atau layanan kami.</p>
            {bannerLogin('Masuk dulu untuk menulis ulasan.')}

            <form id="rv" className="card form-card mt-5 max-w-xl p-5 sm:p-6 hover:transform-none!" noValidate onSubmit={submit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                    <Field id="rt" label="Untuk">
                        <select id="rt" className={K.input} value={rt} onChange={(e) => { setRt(e.target.value); setRid(''); }}>
                            <option value="service">Layanan</option>
                            <option value="doctor">Dokter</option>
                        </select>
                    </Field>
                    <Field id="rid" label="Pilih">
                        <select id="rid" className={K.input} value={rid} onChange={(e) => setRid(e.target.value)}>
                            {targets.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                        </select>
                    </Field>
                </div>
                <Field id="rr" label="Rating">
                    <select id="rr" className={K.input} value={rr} onChange={(e) => setRr(e.target.value)}>
                        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} bintang</option>)}
                    </select>
                </Field>
                <Field id="rx" label="Ulasan" error={error}>
                    <textarea id="rx" rows="3" maxLength="300" className={K.input} value={rx}
                        aria-invalid={error ? 'true' : undefined}
                        onChange={(e) => { setRx(e.target.value); setError(''); }}></textarea>
                </Field>
                <button type="submit" className={K.btnMain}>Kirim ulasan</button>
            </form>

            <div className={K.grid}>
                {rows.length ? rows.map((r) => (
                    <article key={r.id_review} className={K.panel}>
                        <div className="stars" aria-label={`Rating ${r.rating} dari 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                        <h3 className="mt-2 font-display text-lg font-semibold">{targetNama(r)} <span className="tag align-middle">{r.target_type === 'doctor' ? 'dokter' : 'layanan'}</span></h3>
                        <p className="mt-1">{r.ulasan}</p>
                        <p className="mt-3 text-sm text-muted">{auth.userById(r.user_id)?.nama_lengkap || 'Tamu'} · {r.tanggal_ulasan}</p>
                    </article>
                )) : <p className="text-muted">Belum ada ulasan. Jadilah yang pertama.</p>}
            </div>
        </>
    );
}

/* ================= TAB RIWAYAT ================= */
function RiwayatView() {
    const shop = useShop();
    const booking = useBooking();
    const pets = usePets();
    const auth = useAuth();
    const u = auth.user;
    const mine = u ? booking.bookings.filter((b) => b.user_id === u.id_user)
        .sort((a, b) => String(b.booking_time).localeCompare(String(a.booking_time))) : [];
    const myPetIds = u ? pets.pets.filter((p) => p.user_id === u.id_user).map((p) => p.id_pet) : [];
    const recs = booking.medrecs.filter((r) => myPetIds.includes(r.pet_id));

    function unduh() {
        const data = {
            service_bookings: booking.bookings, orders: shop.orders,
            product_reviews: shop.productReviews, reviews: booking.reviews,
        };
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
        a.download = 'db.json';
        a.click();
        URL.revokeObjectURL(a.href);
    }

    return (
        <>
            <h2 className={K.h2}>Booking saya</h2>
            {!u && <p className={K.sub}>Masuk dulu untuk melihat booking dan rekam medis hewanmu.</p>}
            <div className={K.grid}>
                {mine.length ? mine.map((b) => (
                    <article key={b.id_booking} className={K.panel}>
                        <span className="tag">{b.status_booking}</span>
                        <h3 className="mt-3 font-display text-xl font-semibold">{b.booking_code}</h3>
                        <p className="mt-1 text-sm text-muted">{booking.serviceById(b.service_id)?.nama_layanan || 'Layanan'}<br />{String(b.booking_time).replace('T', ' ')}</p>
                        <p className="mt-3 font-display text-2xl font-bold text-brand-strong">{rp(b.total_biaya)}</p>
                    </article>
                )) : <p className="text-muted">Belum ada booking.</p>}
            </div>

            <h2 className={`${K.h2} mt-12`}>Rekam medis hewan</h2>
            <div className={K.grid}>
                {recs.length ? recs.map((r) => (
                    <article key={r.id_medical_record} className={K.panel}>
                        <h3 className="font-display text-xl font-semibold">{pets.petById(r.pet_id)?.nama_hewan || ''}</h3>
                        <p className="mt-1">{r.diagnosis || 'Menunggu pemeriksaan dokter'}</p>
                        <p className="mt-2 text-sm text-muted">Resep: {r.resep_obat}<br />Tindakan: {r.tindakan}<br />{r.record_date} · {booking.vetById(r.dokter_id)?.nama_dokter || ''}</p>
                    </article>
                )) : <p className="text-muted">Belum ada rekam medis.</p>}
            </div>

            <div className={`mt-12 pt-6 ${K.garis}`}>
                <p className="text-sm text-muted">Data booking tersimpan di browser ini. Unduh salinannya untuk dipindahkan ke tim.</p>
                <button type="button" onClick={unduh} className={`mt-3 ${K.btnKecil}`}>Unduh db.json</button>
            </div>
        </>
    );
}
export default Vet
