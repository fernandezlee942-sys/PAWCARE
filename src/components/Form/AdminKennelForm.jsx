import { useState } from 'react'
import { useBooking } from '../../logic/booking.jsx'
import { useToast } from '../../logic/toast.jsx'
import { INPUT, TIPE_KANDANG, STATUS_KANDANG, Field, Daftar, Baris } from './AdminShared.jsx'
import { labelStatus } from '../../logic/utils.js'

/* form kennel (kennels) */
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
    toast('Kennel berhasil ditambahkan.');
  }
  return (
    <>
      <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
        {err && <p className="error-text">{err}</p>}
        <Field label="Cabang *">
          <select className={INPUT} value={f.branch_id} onChange={set('branch_id')}>
            <option value="">Pilih cabang</option>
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
            {STATUS_KANDANG.map((s) => <option key={s} value={s}>{labelStatus(s)}</option>)}
          </select>
        </Field>
        <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah kennel</button>
      </form>
      <Daftar kosong={booking.KENNELS.length === 0}>
        {booking.KENNELS.map((k) => (
          <Baris key={k.id_kennel} judul={k.nomor_kandang || k.nama_kandang}
            meta={[booking.branchById(k.branch_id)?.nama_cabang, k.tipe_kandang, labelStatus(k.status_kandang)].filter(Boolean).join(' · ')}
            onDelete={() => booking.deleteKennel(k.id_kennel)} />
        ))}
      </Daftar>
    </>
  );
}
export default FormKennel
