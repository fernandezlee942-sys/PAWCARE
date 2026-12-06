import { useState } from 'react'
import { useBooking } from '../../logic/booking.jsx'
import { useAuth } from '../../logic/auth.jsx'
import { useToast } from '../../logic/toast.jsx'
import { tanggalLokal } from '../../logic/utils.js'
import { K, Field } from './BookingKlinikForm.jsx'

/* TAB ULASAN */
function UlasanKlinikForm({ targetNama, bannerLogin }) {
  const booking = useBooking();
  const auth = useAuth();
  const toast = useToast();
  const [rt, setRt] = useState('service');
  const [rid, setRid] = useState('');
  const [rr, setRr] = useState('5');
  const [rx, setRx] = useState('');
  const [error, setError] = useState('');
  const targets = rt === 'doctor' ? booking.VETS.map((d) => [d.id_dokter, d.nama_dokter])
    : booking.SERVICES.filter((s) => s.tipe_layanan !== 'Grooming').map((s) => [s.id_service, s.nama_layanan]);
  const rows = [...booking.reviews].reverse().filter((r) => targetNama(r));

  function submit(e) {
    e.preventDefault();
    if (!auth.user) return setError('Masuk dulu untuk menulis ulasan.');
    if (rx.trim().length < 5) return setError('Tulis ulasan minimal 5 karakter.');
    booking.addReview({
      target_type: rt, target_id: Number(rid || targets[0]?.[0]),
      user_id: auth.user.id_user, rating: Number(rr),
      ulasan: rx.trim(), tanggal_ulasan: tanggalLokal(),
    });
    setRx(''); setError('');
    toast('Ulasan berhasil terkirim.');
  }

  return (
    <>
      <h2 className={K.h2}>Ulasan</h2>
      <p className={K.sub}>Ceritakan pengalamanmu dengan dokter atau layanan kami.</p>
      {bannerLogin('Masuk dulu untuk menulis ulasan.')}

      <form id="rv" className="card form-card mt-5 max-w-xl p-5 sm:p-6 hover:transform-none!" noValidate onSubmit={submit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
          <Field id="rt" label="Untuk">
            <select id="rt" className={K.input} value={rt} onChange={(e) => { setRt(e.target.value); setRid(''); }}>
              <option value="service">Layanan</option>
              <option value="doctor">Dokter</option>
            </select>
          </Field>
          <Field id="rid" label="Pilih">
            <select id="rid" className={K.input} value={rid} onChange={(e) => setRid(e.target.value)}>
              {targets.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </Field>
        </div>
        <Field id="rr" label="Rating">
          <select id="rr" className={K.input} value={rr} onChange={(e) => setRr(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} bintang</option>)}
          </select>
        </Field>
        <Field id="rx" label="Ulasan" error={error}>
          <textarea id="rx" rows="3" maxLength="300" className={K.input} value={rx}
            aria-invalid={error ? 'true' : undefined}
            onChange={(e) => { setRx(e.target.value); setError(''); }}></textarea>
        </Field>
        <button type="submit" className={K.btnMain}>Kirim ulasan</button>
      </form>

      <div className={K.grid}>
        {rows.length ? rows.map((r) => (
          <article key={r.id_review} className={K.panel}>
            <div className="stars" aria-label={`Rating ${r.rating} dari 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
            <h3 className="mt-2 font-display text-lg font-semibold">{targetNama(r)} <span className="tag align-middle">{r.target_type === 'doctor' ? 'dokter' : 'layanan'}</span></h3>
            <p className="mt-1">{r.ulasan}</p>
            <p className="mt-3 text-sm text-muted">{auth.userById(r.user_id)?.nama_lengkap || 'Tamu'} · {r.tanggal_ulasan}</p>
          </article>
        )) : <p className="text-muted">Belum ada ulasan. Jadilah yang pertama.</p>}
      </div>
    </>
  );
}
export default UlasanKlinikForm
