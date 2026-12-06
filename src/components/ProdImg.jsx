import { useEffect, useState } from 'react';
import { webImg } from '../supabase.js';

/* Gambar produk dengan fallback berjenjang:
  1) gambar dari Supabase Storage (bucket "produk", file <id>.jpg),
  2) gambar default kategori dari database (categories.gambar_default,
    nama filenya disusun menjadi alamat bucket "placeholder" dulu,
    lalu alamat bucket "produk" untuk nama file yang sama),
  3) emoji kalau semuanya tidak ada / gagal dimuat.
  Selagi gambar asli dimuat, bingkai diisi placeholder (bucket "web",
  file placeholder.jpg) supaya tidak tampak kosong; gambar asli lalu
  muncul dengan fade-in singkat begitu selesai dimuat. Placeholder
  tetap tampil selama tahap fallback berikutnya dimuat juga, dan
  hilang bersih saat semua sumber gagal (emoji yang tampil). */
function ProdImg({ p, className }) {
  const sumber = [p.imgStorage, p.img, p.imgProduk].filter(Boolean);
  const [tahap, setTahap] = useState(0);
  const [dimuat, setDimuat] = useState(false);
  const [phGagal, setPhGagal] = useState(false);
  useEffect(() => { setTahap(0); setDimuat(false); }, [p.id_product, p.imgStorage, p.img, p.imgProduk]);
  if (tahap >= sumber.length) return <span aria-hidden="true">{p.emoji || '🐾'}</span>;
  const placeholder = webImg('placeholder.jpg');
  return (
    <span className="prodimg">
      {placeholder && !dimuat && !phGagal && (
        <img src={placeholder} alt="" aria-hidden="true" className="prodimg-ph"
          onError={() => setPhGagal(true)} />
      )}
      <img src={sumber[tahap]} alt={p.nama_produk} loading="lazy"
        className={`${className || ''} prodimg-real${dimuat ? ' muat' : ''}`.trim()}
        ref={(el) => { if (el && el.complete && el.naturalWidth > 0) setDimuat(true); }}
        onLoad={() => setDimuat(true)}
        onError={() => { setDimuat(false); setTahap((t) => t + 1); }} />
    </span>
  );
}
export default ProdImg
