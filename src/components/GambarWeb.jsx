import { useState } from 'react';
import { webImg } from '../supabase.js';

/* Gambar dari bucket "web" (logo, ikon, hero, galeri) dengan perilaku
  yang sama seperti ProdImg: selagi gambar asli dimuat, tempatnya diisi
  placeholder.jpg dari bucket yang sama; gambar asli muncul dengan
  fade-in singkat begitu selesai dimuat. Mode default mengisi penuh
  wadahnya (hero, galeri, strip geser); mode `inline` untuk gambar
  kecil berukuran tetap seperti logo & ikon banner. */
function GambarWeb({ src, alt, className, id, width, height, inline = false }) {
  const [dimuat, setDimuat] = useState(false);
  const [phGagal, setPhGagal] = useState(false);
  const placeholder = webImg('placeholder.jpg');
  return (
    <span className={`gambarweb${inline ? ' gambarweb-inline' : ''}`}>
      {placeholder && !dimuat && !phGagal && (
        <img src={placeholder} alt="" aria-hidden="true" className="gambarweb-ph"
          onError={() => setPhGagal(true)} />
      )}
      <img src={src} alt={alt} id={id} width={width} height={height}
        className={`${className || ''} gambarweb-real${dimuat ? ' muat' : ''}`.trim()}
        ref={(el) => { if (el && el.complete && el.naturalWidth > 0) setDimuat(true); }}
        onLoad={() => setDimuat(true)} />
    </span>
  );
}
export default GambarWeb
