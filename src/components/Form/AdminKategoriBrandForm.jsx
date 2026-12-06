import { useRef, useState } from 'react'
import { useShop } from '../../logic/shop.jsx'
import { useToast } from '../../logic/toast.jsx'
import { INPUT } from './AdminShared.jsx'

/* kategori & brand */
function FormKategoriBrand() {
  const shop = useShop();
  const toast = useToast();
  const [kat, setKat] = useState('');
  const [katFile, setKatFile] = useState(null);
  const [katErr, setKatErr] = useState('');
  const katFileRef = useRef(null);
  const [brd, setBrd] = useState('');
  async function tambahKat(e) {
    e.preventDefault();
    if (kat.trim().length < 2) return;
    if (!katFile) { setKatErr('Gambar default wajib dipilih. Kategori baru harus punya gambar untuk item yang belum ada fotonya.'); return; }
    setKatErr('');
    const r = await shop.addCategory(kat.trim(), katFile);
    if (r) {
      setKat(''); setKatFile(null);
      if (katFileRef.current) katFileRef.current.value = '';
      toast('Kategori berhasil ditambahkan.');
    }
  }
  async function tambahBrd(e) {
    e.preventDefault();
    if (brd.trim().length < 2) return;
    const r = await shop.addBrand(brd.trim());
    if (r) { setBrd(''); toast('Brand berhasil ditambahkan.'); }
  }
  const chip = (label, onDelete) => (
    <span key={label} className="tag inline-flex items-center gap-2">
      {label}
      <button type="button" aria-label={`Hapus ${label}`} className="font-bold"
        onClick={() => { if (window.confirm(`Hapus "${label}"?`)) onDelete(); }}>×</button>
    </span>
  );
  return (
    <div className="card p-5 sm:p-6 lg:col-span-2">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <form onSubmit={tambahKat}>
            <div className="flex gap-2">
              <input className={INPUT} value={kat} onChange={(e) => setKat(e.target.value)} placeholder="Nama kategori baru" />
              <button type="submit" className="btn-primary px-4 py-2.5 rounded-full font-bold shrink-0">+ Kategori</button>
            </div>
            <label className="mt-2 block text-sm">
              Gambar default kategori (wajib)
              <input ref={katFileRef} type="file" accept="image/*" className="mt-1 block w-full text-sm"
                onChange={(e) => { setKatFile(e.target.files?.[0] || null); setKatErr(''); }} />
            </label>
            {katErr && <p className="error-text">{katErr}</p>}
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            {shop.categories.map((c) => chip(c.nama_kategori, () => shop.deleteCategory(c.id_category)))}
          </div>
        </div>
        <div>
          <form className="flex gap-2" onSubmit={tambahBrd}>
            <input className={INPUT} value={brd} onChange={(e) => setBrd(e.target.value)} placeholder="Nama brand baru" />
            <button type="submit" className="btn-primary px-4 py-2.5 rounded-full font-bold shrink-0">+ Brand</button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            {shop.brands.map((b) => chip(b.nama_brand, () => shop.deleteBrand(b.id_brand)))}
          </div>
        </div>
      </div>
    </div>
  );
}
export default FormKategoriBrand
