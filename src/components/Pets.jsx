import { usePets } from '../logic/pets.jsx';
import PetForm from './Form/PetForm.jsx';

function Pets() {
  const { myPets } = usePets();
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

      <PetForm />
    </>
  );
}

export default Pets;
