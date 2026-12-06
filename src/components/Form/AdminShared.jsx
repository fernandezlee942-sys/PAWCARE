export const INPUT = 'search-input w-full px-4 py-2.5 rounded-2xl';
export const TIPE_LAYANAN = ['Grooming', 'Pet Hotel', 'Vaksinasi', 'Konsultasi'];
export const TIPE_KANDANG = ['Standar', 'Deluxe', 'VIP', 'Suite'];
export const STATUS_KANDANG = ['tersedia', 'terisi', 'perawatan'];

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function Seksi({ id, judul, sub, children }) {
  return (
    <section id={id} className="mt-10">
      <h3 className="font-display text-2xl font-bold">{judul}</h3>
      <p className="mt-1 text-muted text-sm">{sub}</p>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_1.25fr] items-start">{children}</div>
    </section>
  );
}

export function Daftar({ kosong, children }) {
  return (
    <div className="card p-5">
      <ul className="divide-y-[1.5px] divide-[var(--line)] max-h-96 overflow-y-auto pr-1">
        {children}
      </ul>
      {kosong && <p className="text-muted text-sm">Belum ada data.</p>}
    </div>
  );
}

export function Baris({ judul, meta, onDelete, badge, onToggle, toggleLabel }) {
  return (
    <li className="py-2.5 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-semibold truncate">{judul}
          {badge && <span className="ml-2 rounded-full bg-[var(--tint-1)] px-2 py-0.5 text-xs font-bold">{badge}</span>}
        </p>
        {meta && <p className="text-sm text-muted truncate">{meta}</p>}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onToggle && (
          <button type="button" className="btn-outline btn-sm shrink-0" onClick={onToggle}>{toggleLabel}</button>
        )}
        <button type="button" className="btn-outline btn-sm shrink-0"
          onClick={() => { if (window.confirm(`Hapus "${judul}"?`)) onDelete(); }}>Hapus</button>
      </div>
    </li>
  );
}
