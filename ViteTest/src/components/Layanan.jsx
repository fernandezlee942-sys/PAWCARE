import './css/HomeStyle.css'
import './css/LayananStyle.css'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import { useBooking } from '../logic/booking.jsx'
import { usePets } from '../logic/pets.jsx'
import { useAuth } from '../logic/auth.jsx'
import { useToast } from '../logic/toast.jsx'
import { rp, JAM, JENIS_HEWAN, tanggalLokal } from '../logic/utils.js'

// Form booking di halaman ini mengikuti tabel service_bookings:
// user_id, pet_id, service_id, branch_id, booking_time, total_biaya.
const INPUT = 'search-input w-full px-4 py-2.5 rounded-2xl select-text aria-invalid:border-(--brand-strong)!';
const ERR = 'pesan-error min-h-5 text-sm text-brand-strong';
const PAKET_UNGGULAN = [1, 2, 18]; // Grooming Basic, Premium, Anti Kutu

function Field({ id, label, error, children }) {
    return (
        <div className="field">
            <label htmlFor={id} className="field-label mt-0">{label}</label>
            {children}
            <p className={ERR}>{error || ''}</p>
        </div>
    );
}

function Layanan() {
    const booking = useBooking();
    const pets = usePets();
    const auth = useAuth();
    const toast = useToast();
    const navigate = useNavigate();
    const grooming = booking.SERVICES.filter((s) => s.tipe_layanan === 'Grooming');
    const hariIni = tanggalLokal();

    const [petSel, setPetSel] = useState('');
    const [namaBaru, setNamaBaru] = useState('');
    const [jenisBaru, setJenisBaru] = useState('');
    const [serviceId, setServiceId] = useState('');
    const [branchId, setBranchId] = useState('');
    const [tanggal, setTanggal] = useState('');
    const [jam, setJam] = useState('');
    const [errors, setErrors] = useState({});
    const [sukses, setSukses] = useState('');

    const service = booking.serviceById(serviceId);
    const petBaru = petSel === 'new' || (auth.user && pets.myPets.length === 0);
    const clear = (k) => setErrors((e) => ({ ...e, [k]: '' }));

    function pilihPaket(id) {
        setServiceId(String(id));
        clear('layanan');
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    }

    async function submit(e) {
        e.preventDefault();
        setSukses('');
        if (!auth.user) {
            toast('Masuk dulu untuk membuat booking');
            navigate('/account');
            return;
        }
        const er = {};
        if (petBaru) {
            if (namaBaru.trim().length < 2) er.namaBaru = 'Isi nama hewan.';
            if (!jenisBaru) er.jenisBaru = 'Pilih jenis hewan.';
        } else if (!petSel) er.pet = 'Pilih hewan.';
        if (!service) er.layanan = 'Pilih paket grooming.';
        if (!branchId) er.cabang = 'Pilih cabang.';
        if (!tanggal) er.tanggal = 'Tanggal wajib diisi.';
        else if (tanggal < hariIni) er.tanggal = 'Tanggal tidak boleh sudah lewat.';
        if (!jam) er.jam = 'Pilih jam.';
        else if (tanggal && new Date(`${tanggal}T${jam}`) < new Date()) er.jam = 'Jam ini sudah lewat.';
        setErrors(er);
        if (Object.keys(er).length) return;

        let petId = petSel;
        if (petBaru) {
            const p = await pets.addPet({
                user_id: auth.user.id_user, nama_hewan: namaBaru.trim(), jenis_hewan: jenisBaru,
                ras: null, jenis_kelamin: null, tanggal_lahir: null, berat_kg: null, alergi: null, catatan_khusus: null,
            });
            if (!p) return;
            petId = p.id_pet;
        }
        const pet = pets.petById(petId) || { nama_hewan: namaBaru.trim() };
        const bk = await booking.addBooking({
            user_id: auth.user.id_user, pet_id: petId,
            service_id: service.id_service, branch_id: Number(branchId),
            kennel_id: null, dokter_id: null,
            booking_time: `${tanggal}T${jam}`,
            check_in_time: null, check_out_time: null,
            total_biaya: service.harga_layanan,
        });
        if (!bk) return;
        setSukses(`Terima kasih, ${auth.user.nama_lengkap}! Booking ${service.nama_layanan} untuk ${pet.nama_hewan} ` +
            `pada ${tanggal} pukul ${jam} sudah kami catat. Kode booking: ${bk.booking_code}.`);
        toast('Booking grooming tersimpan');
        setPetSel(''); setNamaBaru(''); setJenisBaru(''); setServiceId(''); setBranchId(''); setTanggal(''); setJam('');
    }

    return (
        <div className="bg-page text-ink font-body ContentWrapper">
            <BannerTop />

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

                    <div id="paket-grid" className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
                        {PAKET_UNGGULAN.map((id) => {
                            const p = booking.serviceById(id);
                            if (!p) return null; // data layanan belum termuat dari database
                            const aktif = serviceId === String(id);
                            const garis = 'border-t-[1.5px] border-(--line)';
                            return (
                                <article key={id} data-paket={id} data-aktif={String(aktif)}
                                    className="card group relative flex h-full flex-col border-2! border-(--line)! data-[aktif=true]:border-(--brand-strong)! hover:transform-none!">
                                    {p.populer && <span className="tag absolute top-4 right-4">Paling populer</span>}
                                    <div className="p-6">
                                        <h3 className={`font-display text-xl font-semibold ${p.populer ? 'pr-28' : ''}`}>{p.nama_layanan}</h3>
                                        <p className="mt-1 min-h-10 text-sm text-muted">{p.ringkas}</p>
                                    </div>
                                    <div className={`px-6 py-4 ${garis}`}>
                                        <p className="font-display text-3xl font-bold text-brand-strong">{rp(p.harga_layanan)}</p>
                                        <p className="text-sm font-semibold text-muted">±{p.durasi_menit} menit</p>
                                    </div>
                                    <ul className={`grid flex-1 content-start gap-2 px-6 py-4 text-sm ${garis}`}>
                                        {p.fasilitas.map((f) => (
                                            <li key={f} className="flex items-start gap-2.5">
                                                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-(--brand-strong)" aria-hidden="true"></span>
                                                <span>{f}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className={`p-6 ${garis}`}>
                                        <button type="button" aria-pressed={String(aktif)} onClick={() => pilihPaket(id)}
                                            className="w-full cursor-pointer rounded-full border-[1.5px] border-(--brand-strong) bg-transparent px-6 py-3 font-bold text-(--brand-strong) hover:bg-(--tint-1) group-data-[aktif=true]:bg-(--brand) group-data-[aktif=true]:text-(--on-brand) group-data-[aktif=true]:hover:bg-(--brand)">{aktif ? 'Paket dipilih' : 'Pilih paket'}</button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                <section id="booking" className="max-w-6xl mx-auto px-4 sm:px-5 pb-16">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold">Booking grooming</h2>
                    <p className="mt-1 text-muted">Isi data berikut, kami akan konfirmasi jadwalnya.</p>

                    {!auth.user && (
                        <div className="sub-banner mt-4 max-w-xl">Kamu belum login. Booking butuh akun supaya tercatat atas nama hewanmu. <Link to="/account" className="back-link">Masuk atau buat akun</Link></div>
                    )}

                    <form id="form-booking" className="card form-card mt-5 max-w-xl p-5 sm:p-6" noValidate onSubmit={submit}>
                        <Field id="pet" label="Hewan" error={errors.pet}>
                            <select id="pet" name="pet" className={INPUT} value={petSel}
                                aria-invalid={errors.pet ? 'true' : undefined}
                                onChange={(e) => { setPetSel(e.target.value); clear('pet'); }}>
                                <option value="">-- Pilih --</option>
                                {pets.myPets.map((p) => (
                                    <option key={p.id_pet} value={p.id_pet}>{p.nama_hewan} ({p.jenis_hewan})</option>
                                ))}
                                <option value="new">+ Tambah hewan baru</option>
                            </select>
                        </Field>

                        {petBaru && (
                            <>
                                <Field id="pn" label="Nama hewan" error={errors.namaBaru}>
                                    <input type="text" id="pn" name="pn" className={INPUT} value={namaBaru}
                                        aria-invalid={errors.namaBaru ? 'true' : undefined}
                                        onChange={(e) => { setNamaBaru(e.target.value); clear('namaBaru'); }} />
                                </Field>
                                <Field id="pj" label="Jenis hewan" error={errors.jenisBaru}>
                                    <select id="pj" name="pj" className={INPUT} value={jenisBaru}
                                        aria-invalid={errors.jenisBaru ? 'true' : undefined}
                                        onChange={(e) => { setJenisBaru(e.target.value); clear('jenisBaru'); }}>
                                        <option value="">-- Pilih --</option>
                                        {JENIS_HEWAN.map((j) => <option key={j} value={j}>{j}</option>)}
                                    </select>
                                </Field>
                            </>
                        )}

                        <Field id="layanan-pilihan" label="Paket" error={errors.layanan}>
                            <select id="layanan-pilihan" name="layanan" className={INPUT} value={serviceId}
                                aria-invalid={errors.layanan ? 'true' : undefined}
                                onChange={(e) => { setServiceId(e.target.value); clear('layanan'); }}>
                                <option value="">-- Pilih --</option>
                                {grooming.map((s) => (
                                    <option key={s.id_service} value={s.id_service}>{s.nama_layanan} - {rp(s.harga_layanan)}</option>
                                ))}
                            </select>
                        </Field>

                        <Field id="cabang" label="Cabang" error={errors.cabang}>
                            <select id="cabang" name="cabang" className={INPUT} value={branchId}
                                aria-invalid={errors.cabang ? 'true' : undefined}
                                onChange={(e) => { setBranchId(e.target.value); clear('cabang'); }}>
                                <option value="">-- Pilih --</option>
                                {booking.BRANCHES.map((b) => (
                                    <option key={b.id_branch} value={b.id_branch}>{b.nama_cabang} ({b.kota})</option>
                                ))}
                            </select>
                        </Field>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                            <Field id="tanggal" label="Tanggal" error={errors.tanggal}>
                                <input type="date" id="tanggal" name="tanggal" min={hariIni} className={INPUT} value={tanggal}
                                    aria-invalid={errors.tanggal ? 'true' : undefined}
                                    onChange={(e) => { setTanggal(e.target.value); clear('tanggal'); }} />
                            </Field>
                            <Field id="jam" label="Jam" error={errors.jam}>
                                <select id="jam" name="jam" className={INPUT} value={jam}
                                    aria-invalid={errors.jam ? 'true' : undefined}
                                    onChange={(e) => { setJam(e.target.value); clear('jam'); }}>
                                    <option value="">-- Pilih --</option>
                                    {JAM.map((j) => <option key={j} value={j}>{j}</option>)}
                                </select>
                            </Field>
                        </div>

                        <div id="ringkasan" className="mt-2 rounded-2xl bg-(--tint-1) px-4 py-3 font-bold" aria-live="polite">
                            {service ? `Total: ${rp(service.harga_layanan)} · ${service.nama_layanan} (±${service.durasi_menit} menit)` : 'Total: pilih paket dulu'}
                        </div>

                        <button type="submit"
                            className="mt-5 w-full px-6 py-3 rounded-full font-bold bg-brand text-on-brand cursor-pointer">Kirim
                            booking</button>
                    </form>

                    {sukses && (
                        <div id="sukses" className="sub-banner mt-4 max-w-xl" role="status">{sukses}</div>
                    )}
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
export default Layanan
