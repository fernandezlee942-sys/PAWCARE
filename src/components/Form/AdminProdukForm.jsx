import { useRef, useState } from 'react'
import { useShop } from '../../logic/shop.jsx'
import { useToast } from '../../logic/toast.jsx'
import { rp } from '../../logic/utils.js'
import { INPUT, Field, Daftar, Baris } from './AdminShared.jsx'

/* form produk (products + product_variants) */
function FormProduk() {
  const shop = useShop();
  const toast = useToast();
  const [f, setF] = useState({
    nama_produk: '', category_id: '', brand_id: '', deskripsi: '', aturan_dosis_pakai: '',
    nama_varian: 'Standard', sku: '', harga: '', stok: '',
  });
  const [err, setErr] = useState('');
  const [foto, setFoto] = useState(null);
  const fotoRef = useRef(null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
  async function submit(e) {
    e.preventDefault();
    if (f.nama_produk.trim().length < 3) return setErr('Nama produk minimal 3 karakter.');
    if (!f.category_id || !f.brand_id) return setErr('Kategori dan brand wajib dipilih.');
    if (!(Number(f.harga) > 0)) return setErr('Harga varian harus lebih dari 0.');
    const r = await shop.addProduct({
      nama_produk: f.nama_produk.trim(),
      category_id: f.category_id ? Number(f.category_id) : null,
      brand_id: f.brand_id ? Number(f.brand_id) : null,
      deskripsi: f.deskripsi, aturan_dosis_pakai: f.aturan_dosis_pakai,
      nama_varian: f.nama_varian, sku: f.sku,
      harga: Number(f.harga), stok: Number(f.stok) || 0,
      foto,
    });
    if (!r) return;
    setF({ nama_produk: '', category_id: '', brand_id: '', deskripsi: '', aturan_dosis_pakai: '', nama_varian: 'Standard', sku: '', harga: '', stok: '' });
    setFoto(null);
    if (fotoRef.current) fotoRef.current.value = '';
    toast('Produk berhasil ditambahkan ke katalog.');
  }
  return (
    <>
      <form className="card p-5 sm:p-6 grid gap-4" onSubmit={submit} noValidate>
        {err && <p className="error-text">{err}</p>}
        <Field label="Nama produk *"><input className={INPUT} value={f.nama_produk} onChange={set('nama_produk')} placeholder="Royal Canin Kitten" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Kategori *">
            <select className={INPUT} value={f.category_id} onChange={set('category_id')}>
              <option value="">Pilih kategori</option>
              {shop.categories.map((c) => <option key={c.id_category} value={c.id_category}>{c.nama_kategori}</option>)}
            </select>
          </Field>
          <Field label="Brand *">
            <select className={INPUT} value={f.brand_id} onChange={set('brand_id')}>
              <option value="">Pilih brand</option>
              {shop.brands.map((b) => <option key={b.id_brand} value={b.id_brand}>{b.nama_brand}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Deskripsi"><input className={INPUT} value={f.deskripsi} onChange={set('deskripsi')} placeholder="Deskripsi singkat produk" /></Field>
        <Field label="Aturan pakai / dosis"><input className={INPUT} value={f.aturan_dosis_pakai} onChange={set('aturan_dosis_pakai')} placeholder="2x sehari (boleh kosong)" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Nama varian"><input className={INPUT} value={f.nama_varian} onChange={set('nama_varian')} placeholder="400 gram" /></Field>
          <Field label="Kode stok (SKU)"><input className={INPUT} value={f.sku} onChange={set('sku')} placeholder="RC-KIT-400" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Harga varian (Rp) *"><input className={INPUT} type="number" min="0" value={f.harga} onChange={set('harga')} placeholder="85000" /></Field>
          <Field label="Stok awal"><input className={INPUT} type="number" min="0" value={f.stok} onChange={set('stok')} placeholder="20" /></Field>
        </div>
        <Field label="Foto produk (opsional)">
          <input ref={fotoRef} type="file" accept="image/*" className="block w-full text-sm"
            onChange={(e) => { setFoto(e.target.files?.[0] || null); setErr(''); }} />
        </Field>
        <button type="submit" className="btn-primary px-5 py-2.5 rounded-full font-bold">+ Tambah produk</button>
      </form>
      <Daftar kosong={shop.PRODUCTS.length === 0}>
        {shop.PRODUCTS.map((p) => (
          <Baris key={p.id} judul={p.nama_produk}
            meta={[p.nama_kategori, p.nama_brand, rp(p.price), `stok ${shop.stockOf(p.id)}`].filter(Boolean).join(' · ')}
            badge={p.aktif === false ? 'Nonaktif' : null}
            onToggle={() => shop.setProductAktif(p.id, p.aktif === false)}
            toggleLabel={p.aktif === false ? 'Aktifkan' : 'Nonaktifkan'}
            onDelete={() => shop.deleteProduct(p.id)} />
        ))}
      </Daftar>
    </>
  );
}
export default FormProduk
