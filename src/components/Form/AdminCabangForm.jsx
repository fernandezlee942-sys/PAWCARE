import { useState } from 'react'
import { useBooking } from '../../logic/booking.jsx'
import { useToast } from '../../logic/toast.jsx'
import { INPUT, Field, Daftar, Baris } from './AdminShared.jsx'

/* form cabang (branches) */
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
    toast('Cabang berhasil ditambahkan.');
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
export default FormCabang
