import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from './auth.jsx';
import { useToast } from './toast.jsx';

/* =====================================================================
   PETS — data hewan peliharaan (tabel pets).
   Dimuat dari Supabase saat aplikasi dibuka; tambah hewan langsung
   POST ke tabel pets. Tampilannya ada di components/Pets.jsx.
   ===================================================================== */
const PetsContext = createContext(null);
export const usePets = () => useContext(PetsContext);

export function PetsProvider({ children }) {
  const [pets, setPets] = useState([]);
  const { user } = useAuth();
  const toast = useToast();

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.from('pets').select('*').order('id_pet')
      .then(({ data, error }) => { if (alive && !error && data) setPets(data); });
    return () => { alive = false; };
  }, []);

  const petById = (id) => pets.find((p) => p.id_pet === Number(id) || p.id_pet === id);
  const myPets = user ? pets.filter((p) => p.user_id === user.id_user) : [];

  async function addPet(data) {
    if (!supabase) { toast('Database belum tersambung'); return null; }
    const { data: row, error } = await supabase.from('pets').insert({
      user_id: data.user_id, nama_hewan: data.nama_hewan, jenis_hewan: data.jenis_hewan,
      ras: data.ras ?? null, jenis_kelamin: data.jenis_kelamin ?? null,
      tanggal_lahir: data.tanggal_lahir || null, berat_kg: data.berat_kg ?? null,
      alergi: data.alergi ?? null, catatan_khusus: data.catatan_khusus ?? null,
    }).select().single();
    if (error || !row) { toast('Gagal menyimpan hewan ke database'); return null; }
    setPets((prev) => [...prev, row]);
    return row;
  }

  const value = { pets, petById, myPets, addPet };
  return <PetsContext.Provider value={value}>{children}</PetsContext.Provider>;
}
