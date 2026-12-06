import { useState } from 'react'
import { useBooking } from '../../logic/booking.jsx'
import { useToast } from '../../logic/toast.jsx'
import { rp } from '../../logic/utils.js'
import { INPUT, TIPE_LAYANAN, Field, Daftar, Baris } from './AdminShared.jsx'

/* form layanan (services) */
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
    toast('Layanan berhasil ditambahkan.');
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
export default FormLayanan
