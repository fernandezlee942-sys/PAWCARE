import { useState } from 'react'
import { useBooking } from '../../logic/booking.jsx'
import { useToast } from '../../logic/toast.jsx'
import { INPUT, Field, Daftar, Baris } from './AdminShared.jsx'

/* form dokter (veterinarians, kolom Tabel.sql) */
function FormDokter() {
  const booking = useBooking();
  const toast = useToast();
  const [f, setF] = useState({ nama_dokter: '', no_telepon: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
  async function submit(e) {
    e.preventDefault();
    if (f.nama_dokter.trim().length < 3) return setErr('Nama dokter minimal 3 karakter.');
    const r = await booking.addVet({
      nama_dokter: f.nama_dokter.trim(), no_telepon: f.no_telepon,
    });
    if (!r) return;
    setF({ nama_dokter: '', no_telepon: '' });
    toast('Dokter berhasil ditambahkan.');
  }
  return (
    <>
      <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
        {err && <p className="error-text">{err}</p>}
        <Field label="Nama dokter *"><input className={INPUT} value={f.nama_dokter} onChange={set('nama_dokter')} placeholder="Drh. Nama Dokter" /></Field>
        <Field label="No. telepon"><input className={INPUT} value={f.no_telepon} onChange={set('no_telepon')} placeholder="081300000021" /></Field>
        <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah dokter</button>
      </form>
      <Daftar kosong={booking.VETS.length === 0}>
        {booking.VETS.map((d) => (
          <Baris key={d.id_dokter} judul={d.nama_dokter}
            meta={d.no_telepon || ''}
            onDelete={() => booking.deleteVet(d.id_dokter)} />
        ))}
      </Daftar>
    </>
  );
}
export default FormDokter
