import { closeDialog } from '../../logic/utils.js'

function SubscriptionForm({ dlgRef, subItem, subQty, setSubQty, subFreq, setSubFreq, nextDateStr, onConfirm }) {
  return (
      <dialog id="sub-dialog" ref={dlgRef} className="sub-dialog" aria-labelledby="sub-title"
        onClick={(e) => { if (e.target === e.currentTarget) closeDialog(dlgRef.current); }}>
        <form id="sub-form" onSubmit={(e) => e.preventDefault()}>
          <h3 id="sub-title" className="font-display text-xl font-semibold">Langganan produk</h3>
          <p id="sub-name" className="mt-1 font-semibold text-brand-strong">{subItem?.nama_produk}</p>
          <label htmlFor="sub-qty" className="field-label">Jumlah tiap kirim</label>
          <input id="sub-qty" type="number" min="1" max="10" value={subQty}
            onChange={(e) => setSubQty(e.target.value)} className="search-input w-full px-4 py-2.5 rounded-2xl" />
          <label htmlFor="sub-freq" className="field-label">Dikirim</label>
          <select id="sub-freq" className="search-input w-full px-4 py-2.5 rounded-2xl"
            value={subFreq} onChange={(e) => setSubFreq(e.target.value)}>
            <option value="14">Setiap 2 minggu</option>
            <option value="30">Setiap bulan</option>
            <option value="60">Setiap 2 bulan</option>
          </select>
          <p id="sub-next" className="mt-3 text-sm text-muted">Pengiriman pertama: {nextDateStr}</p>
          <div className="mt-5 flex gap-3 justify-end">
            <button type="button" onClick={() => closeDialog(dlgRef.current)} className="px-5 py-2.5 rounded-full font-bold btn-ghost">Batal</button>
            <button type="button" id="sub-ok" onClick={onConfirm} className="px-5 py-2.5 rounded-full font-bold bg-brand text-on-brand">Mulai
              langganan</button>
          </div>
        </form>
      </dialog>
  );
}
export default SubscriptionForm
