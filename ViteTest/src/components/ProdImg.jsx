import { useEffect, useState } from 'react';

// Gambar produk dengan fallback berjenjang:
// 1) gambar dari Supabase Storage (bucket "produk", file <id>.jpg),
// 2) foto lokal per kategori (public/produk),
// 3) emoji kalau keduanya tidak ada / gagal dimuat.
function ProdImg({ p, className }) {
    const sumber = [p.imgStorage, p.img].filter(Boolean);
    const [tahap, setTahap] = useState(0);
    useEffect(() => { setTahap(0); }, [p.id_product, p.imgStorage, p.img]);
    if (tahap >= sumber.length) return <span aria-hidden="true">{p.emoji || '🐾'}</span>;
    return (
        <img src={sumber[tahap]} alt={p.nama_produk} loading="lazy" className={className}
            onError={() => setTahap((t) => t + 1)} />
    );
}
export default ProdImg
