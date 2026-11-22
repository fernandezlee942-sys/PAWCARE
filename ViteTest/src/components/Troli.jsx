import './css/HomeStyle.css'
import './css/TroliStyle.css'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'

import { ScriptTroli } from '../js/ScriptTroli'
import { DataProdukDummy } from '../js/DataProduk'

function Troli(){
    return(
    <div className="bg-page text-ink font-body ContentWrapper">
        <BannerTop/>
        <main className="max-w-6xl mx-auto px-5 pt-8 pb-16">
            <h1 className="font-display text-3xl sm:text-4xl font-bold">Troli Belanja</h1>
            <p className="mt-1 text-muted">Cek ulang pesanan Anda sebelum checkout.</p>

            <div className="tabs mt-6" role="tablist" aria-label="Menu troli">
                <button className="tab" role="tab" data-tab="cart" aria-selected="true">
                    Troli <span className="tab-count" id="cntCart">0</span>
                </button>
                <button className="tab" role="tab" data-tab="wish" aria-selected="false">
                    Wishlist <span className="tab-count" id="cntWish">0</span>
                </button>
                <button className="tab" role="tab" data-tab="log" aria-selected="false">
                    Riwayat Transaksi <span className="tab-count" id="cntLog">0</span>
                </button>
            </div>

            <section id="tab-cart" className="mt-6 grid lg:grid-cols-[1fr_360px] gap-6 items-start">
                <div>
                    <div className="card">
                        <div className="cart-head">
                            <label className="check-label">
                                <input type="checkbox" id="checkAll" className="check"/>
                                <span>Pilih semua</span>
                            </label>
                            <button id="btnRemoveSel" className="link-btn danger">Hapus terpilih</button>
                        </div>
                        <div id="cartList"></div>
                        <div id="cartEmpty" className="empty hidden">
                            <div className="empty-icon">🛒</div>
                            <p className="font-semibold">Troli Anda masih kosong</p>
                            <p className="text-muted text-sm mt-1">Yuk pilih produk favorit untuk si berbulu.</p>
                            <a href="index.html#produk" className="btn-primary inline-block mt-4">Mulai belanja</a>
                        </div>
                    </div>
                </div>

                <aside className="card summary lg:sticky lg:top-24">
                    <h2 className="font-display text-xl font-semibold">Ringkasan belanja</h2>

                    <div className="voucher mt-4">
                        <input id="voucherInput" type="text" placeholder="Kode voucher (coba PAWCARE10)" aria-label="Kode voucher" className="search-input"/>
                        <button id="btnVoucher" className="btn-outline">Pakai</button>
                    </div>
                    <p id="voucherMsg" className="text-sm mt-2 min-h-5"></p>

                    <dl className="sum-rows">
                        <div><dt>Subtotal (<span id="sumQty">0</span> barang)</dt><dd id="sumSub">Rp0</dd></div>
                        <div><dt>Ongkos kirim</dt><dd id="sumShip">Rp0</dd></div>
                        <div><dt>Diskon</dt><dd id="sumDisc" className="text-ok">-Rp0</dd></div>
                    </dl>
                    <div className="sum-total">
                        <span>Total</span>
                        <span id="sumTotal">Rp0</span>
                    </div>
                    <p className="text-xs text-muted mt-2">Gratis ongkir untuk belanja mulai Rp150.000.</p>

                    <button id="btnCheckout" className="btn-primary w-full mt-4" disabled>Checkout</button>
                </aside>
            </section>

            <section id="tab-wish" className="mt-6 hidden">
                <div id="wishGrid" className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"></div>
                <div id="wishEmpty" className="empty hidden card">
                    <div className="empty-icon">🤍</div>
                    <p className="font-semibold">Wishlist masih kosong</p>
                    <p className="text-muted text-sm mt-1">Tekan ikon hati pada produk untuk menyimpannya di sini.</p>
                </div>
            </section>

            <section id="tab-log" className="mt-6 hidden">
                <div id="logList" className="flex flex-col gap-4"></div>
                <div id="logEmpty" className="empty hidden card">
                    <div className="empty-icon">🧾</div>
                    <p className="font-semibold">Belum ada transaksi</p>
                    <p className="text-muted text-sm mt-1">Pesanan yang Anda buat akan tercatat di sini lengkap dengan tanggal dan ID transaksi.</p>
                </div>
            </section>

            <section className="mt-14" id="rekom">
                <h2 className="font-display text-2xl font-bold">Tambah produk ke troli</h2>

                <div className="mt-5 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
                    <div id="recFilters" className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
                        <button className="chip" data-cat="All" aria-pressed="true">Semua</button>
                        <button className="chip" data-cat="Cat" aria-pressed="false">Cat</button>
                        <button className="chip" data-cat="Dog" aria-pressed="false">Dog</button>
                        <button className="chip" data-cat="Food" aria-pressed="false">Food</button>
                        <button className="chip" data-cat="Accessories" aria-pressed="false">Accessories</button>
                    </div>
                    <input id="recSearch" type="search" placeholder="Cari produk..." aria-label="Cari produk" className="search-input w-full md:w-72"/>
                </div>

                <p id="recCount" className="mt-4 text-sm font-semibold text-muted"></p>
                <div id="recGrid" className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"></div>
                <p id="recEmpty" className="hidden text-center py-16 font-semibold text-muted">
                    Produk tidak ditemukan. Coba kata kunci lain atau pilih kategori Semua.
                </p>
            </section>
        </main>

        <footer className="text-center py-8 text-sm text-muted border-t-[1.5px] border-line">
            © 2026 <span className="font-display font-semibold text-brand-strong">PawCare</span>
        </footer>

        <dialog id="checkoutDialog" className="modal">
            <form id="checkoutForm" method="dialog" className="modal-body" novalidate>
                <div className="flex items-start justify-between gap-4">
                    <h2 className="font-display text-2xl font-bold">Checkout</h2>
                    <button type="button" id="btnCloseDlg" className="icon-btn" aria-label="Tutup">✕</button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 mt-4">
                    <label className="field">
                        <span>Nama penerima</span>
                        <input id="fName" required className="search-input rounded-xl" placeholder="Nama lengkap"/>
                    </label>
                    <label className="field">
                        <span>No. HP</span>
                        <input id="fPhone" required inputmode="tel" className="search-input rounded-xl" placeholder="08xxxxxxxxxx"/>
                    </label>
                    <label className="field sm:col-span-2">
                        <span>Alamat pengiriman</span>
                        <textarea id="fAddr" required rows="2" className="search-input rounded-xl" placeholder="Jalan, kelurahan, kota"></textarea>
                    </label>
                </div>

                <fieldset className="mt-4">
                    <legend className="font-semibold mb-2">Metode pembayaran</legend>
                    <div className="grid sm:grid-cols-3 gap-2">
                        <label className="pay-opt"><input type="radio" name="pay" value="Transfer Bank" checked/><span>🏦 Transfer Bank</span></label>
                        <label className="pay-opt"><input type="radio" name="pay" value="E-Wallet"/><span>📱 E-Wallet</span></label>
                        <label className="pay-opt"><input type="radio" name="pay" value="COD"/><span>💵 Bayar di tempat</span></label>
                    </div>
                </fieldset>

                <div className="mt-4 rounded-2xl p-4 bg-soft">
                    <div className="flex justify-between text-sm"><span className="text-muted">Jumlah barang</span><span id="dlgQty">0</span></div>
                    <div className="flex justify-between font-bold text-lg mt-1"><span>Total bayar</span><span id="dlgTotal">Rp0</span></div>
                </div>
                <p id="formErr" className="text-sm text-danger mt-2 min-h-5"></p>

                <div className="flex gap-3 mt-2">
                    <button type="button" id="btnCancelDlg" className="btn-outline flex-1">Batal</button>
                    <button type="submit" className="btn-primary flex-1">Buat pesanan</button>
                </div>
            </form>
        </dialog>

        <div id="toast" className="toast" role="status" aria-live="polite"></div>
        <BannerBottom/>
    </div>
    )
}
export default Troli