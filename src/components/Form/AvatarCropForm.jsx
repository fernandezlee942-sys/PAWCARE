import { useEffect, useRef, useState } from 'react'
import { closeDialog } from '../../logic/utils.js'

/* POTONG FOTO PROFIL
  Muncul sesudah user memilih file foto, sebelum diunggah: gambar
  ditampilkan di dalam bingkai lingkaran, bisa digeser (pointer) dan
  di-zoom (slider). Tombol Simpan menggambar ulang area lingkaran itu
  ke canvas 512x512 lalu menyerahkan hasilnya sebagai File JPEG ke
  onSave (yang memanggil uploadAvatar seperti biasa). */
const OUT_SIZE = 512;

function AvatarCropForm({ dlgRef, file, onSave, onClose }) {
  const viewRef = useRef(null);
  const dragRef = useRef(null);
  const [img, setImg] = useState(null);
  const [size, setSize] = useState(320);
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);

  /* muat file terpilih sebagai gambar pratinjau; URL objek selalu
    dicabut lagi saat file berganti / komponen ditutup */
  useEffect(() => {
    if (!file) { setImg(null); return; }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      setImg({ url, el: image, w: image.naturalWidth, h: image.naturalHeight });
      setZoom(1);
      setOff({ x: 0, y: 0 });
    };
    image.onerror = () => setImg(null);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  /* ukuran viewport mengikuti lebar aslinya di layar (min(80vw, 320px)) */
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const ukur = () => setSize(el.clientWidth || 320);
    ukur();
    window.addEventListener('resize', ukur);
    return () => window.removeEventListener('resize', ukur);
  }, [file]);

  /* skala dasar: gambar menutupi lingkaran persis (cover), lalu zoom */
  const base = img ? Math.max(size / img.w, size / img.h) : 1;
  const dispW = img ? img.w * base * zoom : 0;
  const dispH = img ? img.h * base * zoom : 0;

  /* geser dibatasi supaya gambar tidak pernah meninggalkan lingkaran */
  function clampOff(o, z) {
    if (!img) return o;
    const s = Math.max(size / img.w, size / img.h) * z;
    const maxX = Math.max(0, (img.w * s - size) / 2);
    const maxY = Math.max(0, (img.h * s - size) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, o.x)),
      y: Math.min(maxY, Math.max(-maxY, o.y)),
    };
  }

  function onPointerDown(e) {
    if (!img) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: off.x, oy: off.y };
  }
  function onPointerMove(e) {
    const d = dragRef.current;
    if (!d) return;
    setOff(clampOff({ x: d.ox + (e.clientX - d.sx), y: d.oy + (e.clientY - d.sy) }, zoom));
  }
  function onPointerUp() { dragRef.current = null; }

  function tutup() {
    closeDialog(dlgRef.current);
    onClose();
  }

  /* gambar area yang terlihat ke canvas 512x512 dengan matematika
    yang sama persis seperti pratinjau, lalu bungkus sebagai File */
  function simpan() {
    if (!img || saving) return;
    const k = OUT_SIZE / size;
    const canvas = document.createElement('canvas');
    canvas.width = OUT_SIZE;
    canvas.height = OUT_SIZE;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, OUT_SIZE, OUT_SIZE);
    ctx.drawImage(img.el,
      (OUT_SIZE - dispW * k) / 2 + off.x * k,
      (OUT_SIZE - dispH * k) / 2 + off.y * k,
      dispW * k, dispH * k);
    setSaving(true);
    canvas.toBlob(async (blob) => {
      setSaving(false);
      if (!blob) return;
      const hasil = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
      const ok = await onSave(hasil);
      if (ok) tutup();
    }, 'image/jpeg', 0.9);
  }

  return (
    <dialog id="crop-dialog" ref={dlgRef} className="crop-dialog" aria-labelledby="crop-title"
      onClick={(e) => { if (e.target === e.currentTarget) tutup(); }}>
      <h3 id="crop-title" className="font-display text-xl font-semibold">Sesuaikan foto profil</h3>
      <p className="mt-1 text-sm text-muted">Geser gambar untuk mengatur posisinya. Pakai slider untuk memperbesar atau memperkecil gambar. Hasilnya akan dipotong mengikuti lingkaran.</p>
      <div ref={viewRef} className="crop-view"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        {img
          ? <img src={img.url} alt="" draggable="false" className="max-w-none absolute select-none"
            style={{ width: dispW, height: dispH, left: (size - dispW) / 2 + off.x, top: (size - dispH) / 2 + off.y }} />
          : <span className="crop-loading">Memuat gambar…</span>}
      </div>
      <label htmlFor="crop-zoom" className="field-label">Zoom</label>
      <input id="crop-zoom" type="range" min="1" max="3" step="0.01" value={zoom}
        onChange={(e) => { const z = Number(e.target.value); setZoom(z); setOff((p) => clampOff(p, z)); }}
        className="w-full" />
      <div className="mt-5 flex gap-3 justify-end">
        <button type="button" onClick={tutup} className="px-5 py-2.5 rounded-full font-bold btn-ghost">Batal</button>
        <button type="button" id="crop-ok" onClick={simpan} disabled={!img || saving}
          className="px-5 py-2.5 rounded-full font-bold bg-brand text-on-brand">Simpan</button>
      </div>
    </dialog>
  );
}
export default AvatarCropForm
