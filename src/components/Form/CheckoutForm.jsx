import { rp, closeDialog } from '../../logic/utils.js'

function CheckoutForm({ dlgRef, fName, setFName, fPhone, setFPhone, fAddr, setFAddr, pay, setPay, formErr, qty, total, onSubmit }) {
  return (
      <dialog id="checkoutDialog" ref={dlgRef} className="checkout-modal"
        onClick={(e) => { if (e.target === e.currentTarget) closeDialog(dlgRef.current); }}>
        <form id="checkoutForm" className="modal-body" noValidate onSubmit={onSubmit}>
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-display text-2xl font-bold">Checkout</h2>
            <button type="button" className="icon-btn" aria-label="Tutup" onClick={() => closeDialog(dlgRef.current)}>✕</button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <label className="field">
              <span>Nama penerima</span>
              <input id="fName" required className="search-input rounded-xl" placeholder="Nama lengkap"
                value={fName} onChange={(e) => setFName(e.target.value)} />
            </label>
            <label className="field">
              <span>No. HP</span>
              <input id="fPhone" required inputMode="tel" className="search-input rounded-xl" placeholder="08xxxxxxxxxx"
                value={fPhone} onChange={(e) => setFPhone(e.target.value)} />
            </label>
            <label className="field sm:col-span-2">
              <span>Alamat pengiriman</span>
              <textarea id="fAddr" required rows="2" className="search-input rounded-xl" placeholder="Jalan, kelurahan, kota"
                value={fAddr} onChange={(e) => setFAddr(e.target.value)}></textarea>
            </label>
          </div>

          <fieldset className="mt-4">
            <legend className="font-semibold mb-2">Metode pembayaran</legend>
            <div className="grid sm:grid-cols-3 gap-2">
              <label className="pay-opt"><input type="radio" name="pay" value="Transfer Bank" checked={pay === 'Transfer Bank'} onChange={() => setPay('Transfer Bank')} /><span>🏦 Transfer Bank</span></label>
              <label className="pay-opt"><input type="radio" name="pay" value="E-Wallet" checked={pay === 'E-Wallet'} onChange={() => setPay('E-Wallet')} /><span>📱 E-Wallet</span></label>
              <label className="pay-opt"><input type="radio" name="pay" value="COD" checked={pay === 'COD'} onChange={() => setPay('COD')} /><span>💵 Bayar di tempat</span></label>
            </div>
          </fieldset>

          <div className="mt-4 rounded-2xl p-4 bg-soft">
            <div className="flex justify-between text-sm"><span className="text-muted">Jumlah barang</span><span id="dlgQty">{qty}</span></div>
            <div className="flex justify-between font-bold text-lg mt-1"><span>Total bayar</span><span id="dlgTotal">{rp(total)}</span></div>
          </div>
          <p id="formErr" className="text-sm text-danger mt-2 min-h-5">{formErr}</p>

          <div className="flex gap-3 mt-2">
            <button type="button" className="btn-outline flex-1" onClick={() => closeDialog(dlgRef.current)}>Batal</button>
            <button type="submit" className="btn-primary flex-1">Buat pesanan</button>
          </div>
        </form>
      </dialog>
  );
}
export default CheckoutForm
