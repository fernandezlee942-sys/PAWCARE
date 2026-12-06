import { useState } from 'react'
import { useBooking } from '../../logic/booking.jsx'
import { usePets } from '../../logic/pets.jsx'
import { useAuth } from '../../logic/auth.jsx'
import { useToast } from '../../logic/toast.jsx'
import { INPUT, Field, Daftar, Baris } from './AdminShared.jsx'

/* form rekam medis (pet_medical_records) */
function FormMedrec() {
  const booking = useBooking();
  const pets = usePets();
  const auth = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ pet_id: '', dokter_id: '', booking_id: '', diagnosis: '', resep_obat: '', tindakan: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
  const bookingPet = booking.bookings.filter((b) => b.pet_id === Number(f.pet_id));
  async function submit(e) {
    e.preventDefault();
    if (!f.pet_id) return setErr('Pilih hewan dulu.');
    if (!f.dokter_id) return setErr('Pilih dokter dulu.');
    if (!f.diagnosis.trim() && !f.tindakan.trim()) return setErr('Isi minimal diagnosis atau tindakan.');
    const r = await booking.addMedrec({
      pet_id: Number(f.pet_id),
      booking_id: f.booking_id ? Number(f.booking_id) : null,
      dokter_id: Number(f.dokter_id),
      diagnosis: f.diagnosis.trim() || null,
      resep_obat: f.resep_obat.trim() || null,
      tindakan: f.tindakan.trim() || null,
    });
    if (!r) return;
    setF({ pet_id: '', dokter_id: '', booking_id: '', diagnosis: '', resep_obat: '', tindakan: '' });
    toast('Rekam medis berhasil ditambahkan.');
  }
  return (
    <>
      <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
        {err && <p className="error-text">{err}</p>}
        <Field label="Hewan *">
          <select className={INPUT} value={f.pet_id} onChange={(e) => { setF({ ...f, pet_id: e.target.value, booking_id: '' }); setErr(''); }}>
            <option value="">Pilih hewan</option>
            {pets.pets.map((p) => <option key={p.id_pet} value={p.id_pet}>{p.nama_hewan} ({auth.userById(p.user_id)?.nama_lengkap || p.user_id})</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Dokter *">
            <select className={INPUT} value={f.dokter_id} onChange={set('dokter_id')}>
              <option value="">Pilih dokter</option>
              {booking.VETS.map((d) => <option key={d.id_dokter} value={d.id_dokter}>{d.nama_dokter}</option>)}
            </select>
          </Field>
          <Field label="Booking (opsional)">
            <select className={INPUT} value={f.booking_id} onChange={set('booking_id')}>
              <option value="">Tanpa booking</option>
              {bookingPet.map((b) => <option key={b.id_booking} value={b.id_booking}>{b.booking_code} · {booking.serviceById(b.service_id)?.nama_layanan || b.service_id}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Diagnosis"><input className={INPUT} value={f.diagnosis} onChange={set('diagnosis')} placeholder="Hasil pemeriksaan" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Resep obat"><input className={INPUT} value={f.resep_obat} onChange={set('resep_obat')} placeholder="Vitamin bulu" /></Field>
          <Field label="Tindakan"><input className={INPUT} value={f.tindakan} onChange={set('tindakan')} placeholder="Pemeriksaan kulit" /></Field>
        </div>
        <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah rekam medis</button>
      </form>
      <Daftar kosong={booking.medrecs.length === 0}>
        {booking.medrecs.map((m) => (
          <Baris key={m.id_medical_record}
            judul={pets.petById(m.pet_id)?.nama_hewan || `Hewan #${m.pet_id}`}
            meta={[booking.vetById(m.dokter_id)?.nama_dokter, m.diagnosis, m.record_date].filter(Boolean).join(' · ')}
            onDelete={() => booking.deleteMedrec(m.id_medical_record)} />
        ))}
      </Daftar>
    </>
  );
}
export default FormMedrec
