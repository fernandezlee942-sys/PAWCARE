import { useEffect, useState } from 'react'
import { useBooking } from '../../logic/booking.jsx'
import { usePets } from '../../logic/pets.jsx'
import { useAuth } from '../../logic/auth.jsx'
import { useToast } from '../../logic/toast.jsx'
import { rp, JENIS_HEWAN, tanggalLokal } from '../../logic/utils.js'

export const K = {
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

export function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">{label}</label>
      {children}
      <p className="pesan-error min-h-5 text-sm text-brand-strong">{error || ''}</p>
    </div>
  );
}

/* FORM BOOKING KLINIK */
function BookingKlinikForm({ pilihan, clearPilihan, bannerLogin, selesai }) {
  const booking = useBooking();
  const pets = usePets();
  const auth = useAuth();
  const toast = useToast();
  const hariIni = tanggalLokal();
  const layananKlinik = booking.SERVICES.filter((s) => s.tipe_layanan !== 'Grooming');
  const [petSel, setPetSel] = useState('');
  const [namaBaru, setNamaBaru] = useState('');
  const [jenisBaru, setJenisBaru] = useState('');
  const [svcId, setSvcId] = useState(pilihan.service ? String(pilihan.service) : '');
  const [branchId, setBranchId] = useState('');
  const [dokterId, setDokterId] = useState(pilihan.dokter ? String(pilihan.dokter) : '');
  const [kennelId, setKennelId] = useState('');
  const [ci, setCi] = useState('');
  const [co, setCo] = useState('');
  const [bt, setBt] = useState('');
  const [jm, setJm] = useState('');
  const [errors, setErrors] = useState({});

  /* eslint-disable-next-line react-hooks/exhaustive-deps */
  useEffect(() => { clearPilihan(); }, []);

  const service = booking.serviceById(svcId);
  const isHotel = service?.tipe_layanan === 'Pet Hotel';
  const needsDokter = service && (service.tipe_layanan === 'Konsultasi' || service.tipe_layanan === 'Vaksinasi');
  const petBaru = petSel === 'new' || (auth.user && pets.myPets.length === 0);
  const malam = ci && co ? Math.max(0, Math.round((new Date(co) - new Date(ci)) / 864e5)) : 0;
  const total = !service ? 0 : isHotel ? service.harga_layanan * malam : service.harga_layanan;
  const kennels = booking.KENNELS.filter((k) => k.branch_id === Number(branchId) && k.status_kandang === 'tersedia');

  /* Daftar dokter pada formulir ini berasal dari akun user yang
      hak aksesnya vet. Setiap akun vet dicocokkan ke baris dokter
      pada tabel veterinarians dari nama lengkapnya, dan yang
      disimpan pada booking tetap id dokter dari tabel itu, jadi
      tampilan daftarnya sama seperti sebelumnya. Akun vet yang
      namanya belum cocok dengan data dokter mana pun tidak
      ditampilkan, karena booking untuknya tidak bisa menunjuk
      ke dokter mana pun. */
  const daftarDokter = auth.users
    .filter((u) => u.user_privilege === 'vet')
    .map((u) => booking.VETS.find((v) => String(v.nama_dokter).trim().toLowerCase() === String(u.nama_lengkap).trim().toLowerCase()))
    .filter(Boolean);

  /* Jam yang sudah terisi untuk dokter dan tanggal yang sedang
      dipilih, diambil dari daftar booking yang sudah dimuat. Booking
      yang sudah dibatalkan tidak dihitung. Jam terisi ini tidak bisa
      dipilih pada daftar jam, dan penyimpanan booking tetap
      memeriksanya sekali lagi ke database. */
  const jamTerisi = new Set(
    booking.bookings
      .filter((b) => needsDokter && dokterId && bt
        && Number(b.dokter_id) === Number(dokterId)
        && b.status_booking !== 'dibatalkan'
        && String(b.booking_time).slice(0, 10) === bt)
      .map((b) => String(b.booking_time).slice(11, 16)),
  );
  const clear = (k) => setErrors((e) => ({ ...e, [k]: '' }));
  const inv = (k) => errors[k] ? 'true' : undefined;

  async function submit(e) {
    e.preventDefault();
    if (!auth.user) { toast('Kamu belum masuk. Silakan masuk dulu untuk membuat booking.'); return; }
    const er = {};
    if (petBaru) {
      if (namaBaru.trim().length < 2) er.pn = 'Isi nama hewan.';
      if (!jenisBaru) er.pj = 'Pilih jenis hewan.';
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
      const p = await pets.addPet({
        user_id: auth.user.id_user, nama_hewan: namaBaru.trim(), jenis_hewan: jenisBaru,
        ras: null, jenis_kelamin: null, tanggal_lahir: null, berat_kg: null, alergi: null, catatan_khusus: null,
      });
      if (!p) return;
      petId = p.id_pet;
    }
    const bk = await booking.addBooking({
      user_id: auth.user.id_user, pet_id: petId,
      service_id: service.id_service, branch_id: Number(branchId),
      kennel_id: isHotel ? Number(kennelId) : null,
      dokter_id: needsDokter ? Number(dokterId) : null,
      booking_time: isHotel ? `${ci}T09:00` : `${bt}T${jm}`,
      check_in_time: isHotel ? ci : null,
      check_out_time: isHotel ? co : null,
      total_biaya: total,
    });
    if (!bk) return;
    toast('Booking berhasil disimpan.');
    selesai();
  }

  return (
    <>
      <h2 className={K.h2}>Booking</h2>
      <p className={K.sub}>Pilih layanan, cabang, dan jadwal. Booking akan tercatat di Riwayat saya.</p>
      {bannerLogin('Kamu belum masuk. Booking membutuhkan akun supaya tercatat atas nama hewanmu.')}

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
            {layananKlinik.map((s) => <option key={s.id_service} value={s.id_service}>{s.nama_layanan} ({rp(s.harga_layanan)})</option>)}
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
                {daftarDokter.map((d) => <option key={d.id_dokter} value={d.id_dokter}>{d.nama_dokter} ({d.no_str})</option>)}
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
                {booking.jamBooking.map((j) => <option key={j} value={j} disabled={jamTerisi.has(j)}>{j}</option>)}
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
export default BookingKlinikForm
