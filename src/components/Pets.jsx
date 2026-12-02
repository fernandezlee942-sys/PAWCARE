import { useState } from 'react';
import { useAuth } from '../logic/auth.jsx';
import { usePets } from '../logic/pets.jsx';
import { useToast } from '../logic/toast.jsx';
import { JENIS_HEWAN, tanggalLokal } from '../logic/utils.js';

const INPUT = 'search-input w-full px-4 py-2.5 rounded-2xl';

/* Daftar hewan milik user yang login + form tambah hewan.
   Datanya dari logic/pets.jsx (tabel pets di Supabase);
   komponen ini hanya tampilan. Dipakai halaman Akun. */
function Pets() {
  const { user } = useAuth();
  const { myPets, addPet } = usePets();
  const toast = useToast();
  const [form, setForm] = useState({
    nama_hewan: '', jenis_hewan: '', ras: '', jenis_kelamin: '',
    tanggal_lahir: '', berat_kg: '', alergi: '', catatan_khusus: '',
  });
  const [error, setError] = useState('');
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setError(''); };

  async function tambahHewan(e) {
    e.preventDefault();
    if (!user) return;
    if (form.nama_hewan.trim().length < 2) return setError('Nama hewan minimal 2 karakter.');
    if (!form.jenis_hewan) return setError('Pilih jenis hewan.');
    const p = await addPet({
      user_id: user.id_user,
      nama_hewan: form.nama_hewan.trim(),
      jenis_hewan: form.jenis_hewan,
      ras: form.ras || null,
      jenis_kelamin: form.jenis_kelamin || null,
      tanggal_lahir: form.tanggal_lahir || null,
      berat_kg: form.berat_kg === '' ? null : Number(form.berat_kg),
      alergi: form.alergi || null,
      catatan_khusus: form.catatan_khusus || null,
    });
    if (!p) return setError('Gagal menyimpan ke database. Coba lagi.');
    setForm({ nama_hewan: '', jenis_hewan: '', ras: '', jenis_kelamin: '', tanggal_lahir: '', berat_kg: '', alergi: '', catatan_khusus: '' });
    toast('Hewan ditambahkan');
  }

  return (
    <>
      <h3 className="font-display text-2xl font-bold mt-10">Hewan saya</h3>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {myPets.map((p) => (
          <article key={p.id_pet} className="card p-5">
            <span className="tag">{p.jenis_hewan}</span>
            <h4 className="mt-2 font-display text-xl font-semibold">{p.nama_hewan}</h4>
            <p className="mt-1 text-sm text-muted">
              {p.ras || '-'}{p.jenis_kelamin ? ' · ' + p.jenis_kelamin : ''}
              {p.berat_kg ? ` · ${p.berat_kg} kg` : ''}
              {p.tanggal_lahir ? <><br />Lahir: {p.tanggal_lahir}</> : null}
              {p.alergi ? <><br />Alergi: {p.alergi}</> : null}
              {p.catatan_khusus ? <><br />Catatan: {p.catatan_khusus}</> : null}
            </p>
          </article>
        ))}
        {myPets.length === 0 && <p className="text-muted">Belum ada hewan terdaftar. Tambahkan lewat form di bawah.</p>}
      </div>

      <form className="card form-card mt-8 max-w-xl p-5 sm:p-6" noValidate onSubmit={tambahHewan}>
        <h4 className="font-display text-xl font-semibold">Tambah hewan</h4>
        <div className="field">
          <label htmlFor="pt-nama" className="field-label">Nama hewan</label>
          <input id="pt-nama" className={INPUT} value={form.nama_hewan} onChange={set('nama_hewan')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
          <div className="field">
            <label htmlFor="pt-jenis" className="field-label">Jenis hewan</label>
            <select id="pt-jenis" className={INPUT} value={form.jenis_hewan} onChange={set('jenis_hewan')}>
              <option value="">-- Pilih --</option>
              {JENIS_HEWAN.map((j) => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pt-ras" className="field-label">Ras</label>
            <input id="pt-ras" className={INPUT} value={form.ras} onChange={set('ras')} />
          </div>
          <div className="field">
            <label htmlFor="pt-kelamin" className="field-label">Jenis kelamin</label>
            <select id="pt-kelamin" className={INPUT} value={form.jenis_kelamin} onChange={set('jenis_kelamin')}>
              <option value="">-- Pilih --</option>
              <option value="Jantan">Jantan</option>
              <option value="Betina">Betina</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="pt-lahir" className="field-label">Tanggal lahir</label>
            <input id="pt-lahir" type="date" max={tanggalLokal()} className={INPUT} value={form.tanggal_lahir} onChange={set('tanggal_lahir')} />
          </div>
          <div className="field">
            <label htmlFor="pt-berat" className="field-label">Berat (kg)</label>
            <input id="pt-berat" type="number" step="0.01" min="0" className={INPUT} value={form.berat_kg} onChange={set('berat_kg')} />
          </div>
          <div className="field">
            <label htmlFor="pt-alergi" className="field-label">Alergi</label>
            <input id="pt-alergi" className={INPUT} value={form.alergi} onChange={set('alergi')} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="pt-catatan" className="field-label">Catatan khusus</label>
          <textarea id="pt-catatan" rows="2" className={INPUT} value={form.catatan_khusus} onChange={set('catatan_khusus')}></textarea>
        </div>
        {error && <p className="pesan-error min-h-5 text-sm text-brand-strong">{error}</p>}
        <button type="submit" className="mt-3 w-full px-6 py-3 rounded-full font-bold bg-brand text-on-brand cursor-pointer">Simpan hewan</button>
      </form>
    </>
  );
}

export default Pets;
