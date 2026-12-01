import './css/HomeStyle.css'
import './css/TroliStyle.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import ProdImg from './ProdImg'
import { useShop } from '../logic/shop.jsx'
import { useAuth } from '../logic/auth.jsx'
import { useToast } from '../logic/toast.jsx'
import { rp, FREE_SHIP_MIN, SHIP_FEE, VOUCHERS, openDialog, closeDialog } from '../logic/utils.js'

/* Port penuh ScriptTroli.js ke React.
   Checkout menulis orders + order_details (status_order enum Tabel.sql):
   menunggu_pembayaran -> diproses / dibatalkan. */
const STATUS = {
    menunggu_pembayaran: { label: 'Menunggu pembayaran', cls: 'pending' },
    diproses: { label: 'Diproses', cls: 'pending' },
    dikirim: { label: 'Dikirim', cls: 'success' },
    selesai: { label: 'Berhasil', cls: 'success' },
    dibatalkan: { label: 'Dibatalkan', cls: 'canceled' },
};
const REC_CATS = ['All', 'Cat', 'Dog', 'Food', 'Accessories'];

function Troli() {
    const shop = useShop();
    const auth = useAuth();
    const toast = useToast();
    const [tab, setTab] = useState('cart');
    const [voucherInput, setVoucherInput] = useState('');
    const [voucher, setVoucher] = useState(null);
    const [voucherMsg, setVoucherMsg] = useState({ teks: '', ok: null });
    const [recCat, setRecCat] = useState('All');
    const [recQ, setRecQ] = useState('');

    /* ----- normalisasi troli seperti renderCart() lama ----- */
    useEffect(() => {
        const bersih = shop.cart.filter((c) => shop.prod(c.id)).map((c) => {
            const s = shop.stockOf(c.id);
            const n = { ...c };
            if (s === 0) n.checked = false;
            if (s > 0 && n.qty > s) n.qty = s;
            if (n.qty < 1) n.qty = 1;
            return n;
        });
        if (JSON.stringify(bersih) !== JSON.stringify(shop.cart)) shop.setCart(bersih);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const cartItems = shop.cart.filter((c) => shop.prod(c.id));
    const sel = cartItems.filter((c) => c.checked && shop.stockOf(c.id) > 0);
    const qty = sel.reduce((a, c) => a + c.qty, 0);
    const sub = sel.reduce((a, c) => a + shop.prod(c.id).price * c.qty, 0);
    const ship = sub === 0 || sub >= FREE_SHIP_MIN ? 0 : SHIP_FEE;
    const disc = voucher ? Math.floor(sub * VOUCHERS[voucher]) : 0;
    const total = sub + ship - disc;
    const selectable = cartItems.filter((c) => shop.stockOf(c.id) > 0);
    const allChecked = selectable.length > 0 && selectable.every((c) => c.checked);

    const upd = (id, fn) => shop.setCart(shop.cart.map((c) => c.id === id ? fn({ ...c }) : c));

    function pakaiVoucher() {
        const code = voucherInput.trim().toUpperCase();
        if (VOUCHERS[code]) {
            setVoucher(code);
            setVoucherMsg({ teks: `Voucher ${code} dipakai: diskon ${VOUCHERS[code] * 100}%`, ok: true });
        } else {
            setVoucher(null);
            setVoucherMsg({ teks: code ? 'Kode voucher tidak valid' : 'Masukkan kode voucher dulu', ok: false });
        }
    }

    function hapusTerpilih() {
        const n = shop.cart.filter((c) => c.checked).length;
        if (!n) return toast('Pilih item yang ingin dihapus');
        shop.setCart(shop.cart.filter((c) => !c.checked));
        toast(`${n} item dihapus`);
    }

    function tambahKeTroli(id) {
        const r = shop.addToCart(id);
        toast(r.msg);
    }

    /* ----- rekomendasi / semua produk ----- */
    const q = recQ.trim().toLowerCase();
    const recItems = shop.PRODUCTS.filter((p) =>
        (recCat === 'All' || p.cats.includes(recCat)) &&
        (!q || p.nama_produk.toLowerCase().includes(q) || p.cats.join(' · ').toLowerCase().includes(q)));

    function prodCard(p, mode) {
        const s = shop.stockOf(p.id);
        const liked = shop.wish.includes(p.id);
        return (
            <article key={p.id} className="card prod" data-id={p.id}>
                <div className="pic">
                    <span className="img-wrap"><ProdImg p={p} /></span>
                    <button className={`icon-btn heart ${liked ? 'on' : ''}`} aria-label="Wishlist"
                        onClick={() => toast(shop.toggleWish(p.id))}>{liked ? '❤️' : '🤍'}</button>
                </div>
                <div className="body">
                    <span className="tag" style={{ alignSelf: 'flex-start' }}>{p.cats.join(' · ')}</span>
                    <div className="name"><Link to={'/item/' + p.id}>{p.nama_produk}</Link></div>
                    <div className="price">{rp(p.price)}</div>
                    <div className={`stock-note ${s <= 5 ? 'low' : ''}`}>{s === 0 ? 'Stok habis' : s <= 5 ? `Sisa ${s} lagi!` : `Stok: ${s}`}</div>
                    <div className="foot">
                        <button className="btn-primary" disabled={s === 0} onClick={() => tambahKeTroli(p.id)}>{s === 0 ? 'Habis' : '+ Troli'}</button>
                        {mode === 'wish' && <button className="btn-outline" onClick={() => toast(shop.toggleWish(p.id))}>Hapus</button>}
                    </div>
                </div>
            </article>
        );
    }

    /* ----- checkout ----- */
    const dlgRef = useRef(null);
    const [fName, setFName] = useState('');
    const [fPhone, setFPhone] = useState('');
    const [fAddr, setFAddr] = useState('');
    const [pay, setPay] = useState('Transfer Bank');
    const [formErr, setFormErr] = useState('');

    function bukaCheckout() {
        if (!qty) return;
        if (!auth.user) {
            toast('Masuk dulu untuk checkout — pesanan tersimpan ke database');
            return;
        }
        if (auth.user) {
            setFName((v) => v || auth.user.nama_lengkap || '');
            setFPhone((v) => v || auth.user.no_hp || '');
            setFAddr((v) => v || auth.user.alamat || '');
        }
        setFormErr('');
        openDialog(dlgRef.current);
    }
    async function submitCheckout(e) {
        e.preventDefault();
        const name = fName.trim(), phone = fPhone.trim(), addr = fAddr.trim();
        if (!name || !phone || !addr) return setFormErr('Lengkapi nama, no. HP, dan alamat dulu ya.');
        if (!/^[0-9+\-\s]{8,16}$/.test(phone)) return setFormErr('Format no. HP belum benar.');
        const r = await shop.checkout({ buyer: { nama_lengkap: name, no_hp: phone, alamat: addr }, pay, voucher });
        if (!r.ok) return setFormErr(r.msg);
        closeDialog(dlgRef.current);
        setVoucher(null); setVoucherInput(''); setVoucherMsg({ teks: '', ok: null });
        setTab('log');
        toast('Pesanan dibuat. Silakan selesaikan pembayaran.');
    }

    return (
        <div className="bg-page text-ink font-body ContentWrapper">
            <BannerTop />
            <main className="max-w-6xl mx-auto px-5 pt-8 pb-16">
                <h1 className="font-display text-3xl sm:text-4xl font-bold">Troli Belanja</h1>
                <p className="mt-1 text-muted">Cek ulang pesanan Anda sebelum checkout.</p>

                <div className="tabs mt-6" role="tablist" aria-label="Menu troli">
                    <button className="tab" role="tab" aria-selected={String(tab === 'cart')} onClick={() => setTab('cart')}>
                        Troli <span className="tab-count" id="cntCart">{cartItems.length}</span>
                    </button>
                    <button className="tab" role="tab" aria-selected={String(tab === 'wish')} onClick={() => setTab('wish')}>
                        Wishlist <span className="tab-count" id="cntWish">{shop.wish.length}</span>
                    </button>
                    <button className="tab" role="tab" aria-selected={String(tab === 'log')} onClick={() => setTab('log')}>
                        Riwayat Transaksi <span className="tab-count" id="cntLog">{shop.orders.length}</span>
                    </button>
                </div>

                {tab === 'cart' && (
                    <section id="tab-cart" className="mt-6 grid lg:grid-cols-[1fr_360px] gap-6 items-start">
                        <div>
                            <div className="card">
                                {cartItems.length > 0 && (
                                    <div className="cart-head">
                                        <label className="check-label">
                                            <input type="checkbox" id="checkAll" className="check" checked={allChecked}
                                                onChange={(e) => shop.setCart(shop.cart.map((c) => shop.stockOf(c.id) > 0 ? { ...c, checked: e.target.checked } : c))} />
                                            <span>Pilih semua</span>
                                        </label>
                                        <button id="btnRemoveSel" className="link-btn danger" onClick={hapusTerpilih}>Hapus terpilih</button>
                                    </div>
                                )}
                                <div id="cartList">
                                    {cartItems.map((c) => {
                                        const p = shop.prod(c.id);
                                        const s = shop.stockOf(c.id);
                                        const sold = s === 0;
                                        const liked = shop.wish.includes(c.id);
                                        const note = sold ? 'Stok habis' : s <= 5 ? `Sisa ${s} lagi!` : `Stok: ${s}`;
                                        return (
                                            <article key={c.id} className={`cart-item ${sold ? 'soldout' : ''}`} data-id={c.id}>
                                                <input type="checkbox" className="check" aria-label={`Pilih ${p.nama_produk}`}
                                                    checked={c.checked} disabled={sold}
                                                    onChange={(e) => upd(c.id, (n) => ({ ...n, checked: e.target.checked }))} />
                                                <div className="thumb"><span className="img-wrap"><ProdImg p={p} /></span></div>
                                                <div className="item-info">
                                                    <span className="tag">{p.cats.join(' · ')}</span>
                                                    <div className="item-name"><Link to={'/item/' + p.id}>{p.nama_produk}</Link></div>
                                                    <div className="item-price">{rp(p.price)}</div>
                                                    <div className={`stock-note ${s <= 5 ? 'low' : ''}`}>{note}</div>
                                                </div>
                                                <div className="item-row2">
                                                    <div className="qty">
                                                        <button aria-label="Kurangi" disabled={c.qty <= 1 || sold}
                                                            onClick={() => upd(c.id, (n) => ({ ...n, qty: n.qty - 1 }))}>−</button>
                                                        <span>{c.qty}</span>
                                                        <button aria-label="Tambah" disabled={c.qty >= s}
                                                            onClick={() => upd(c.id, (n) => ({ ...n, qty: n.qty + 1 }))}>+</button>
                                                    </div>
                                                    <div className="item-sub">{rp(p.price * c.qty)}</div>
                                                    <div className="item-actions">
                                                        <button className={`icon-btn ${liked ? 'on' : ''}`} aria-label="Wishlist"
                                                            onClick={() => toast(shop.toggleWish(c.id))}>{liked ? '❤️' : '🤍'}</button>
                                                        <button className="icon-btn trash" aria-label="Hapus"
                                                            onClick={() => { shop.setCart(shop.cart.filter((x) => x.id !== c.id)); toast('Item dihapus dari troli'); }}>🗑️</button>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                                {cartItems.length === 0 && (
                                    <div id="cartEmpty" className="empty">
                                        <div className="empty-icon">🛒</div>
                                        <p className="font-semibold">Troli Anda masih kosong</p>
                                        <p className="text-muted text-sm mt-1">Yuk pilih produk favorit untuk si berbulu.</p>
                                        <Link to="/#produk" className="btn-primary inline-block mt-4">Mulai belanja</Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        <aside className="card summary lg:sticky lg:top-24">
                            <h2 className="font-display text-xl font-semibold">Ringkasan belanja</h2>

                            <div className="voucher mt-4">
                                <input id="voucherInput" type="text" placeholder="Kode voucher (coba PAWCARE10)" aria-label="Kode voucher" className="search-input"
                                    value={voucherInput} onChange={(e) => setVoucherInput(e.target.value)} />
                                <button id="btnVoucher" className="btn-outline" onClick={pakaiVoucher}>Pakai</button>
                            </div>
                            <p id="voucherMsg" className={`text-sm mt-2 min-h-5 ${voucherMsg.ok === null ? '' : voucherMsg.ok ? 'text-ok' : 'text-danger'}`}>{voucherMsg.teks}</p>

                            <dl className="sum-rows">
                                <div><dt>Subtotal (<span id="sumQty">{qty}</span> barang)</dt><dd id="sumSub">{rp(sub)}</dd></div>
                                <div><dt>Ongkos kirim</dt><dd id="sumShip">{ship === 0 && sub > 0 ? 'Gratis' : rp(ship)}</dd></div>
                                <div><dt>Diskon</dt><dd id="sumDisc" className="text-ok">-{rp(disc)}</dd></div>
                            </dl>
                            <div className="sum-total">
                                <span>Total</span>
                                <span id="sumTotal">{rp(total)}</span>
                            </div>
                            <p className="text-xs text-muted mt-2">Gratis ongkir untuk belanja mulai Rp150.000.</p>

                            <button id="btnCheckout" className="btn-primary w-full mt-4" disabled={qty === 0} onClick={bukaCheckout}>Checkout</button>
                        </aside>
                    </section>
                )}

                {tab === 'wish' && (
                    <section id="tab-wish" className="mt-6">
                        <div id="wishGrid" className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                            {shop.wish.map((id) => shop.prod(id)).filter(Boolean).map((p) => prodCard(p, 'wish'))}
                        </div>
                        {shop.wish.length === 0 && (
                            <div id="wishEmpty" className="empty card">
                                <div className="empty-icon">🤍</div>
                                <p className="font-semibold">Wishlist masih kosong</p>
                                <p className="text-muted text-sm mt-1">Tekan ikon hati pada produk untuk menyimpannya di sini.</p>
                            </div>
                        )}
                    </section>
                )}

                {tab === 'log' && (
                    <section id="tab-log" className="mt-6">
                        <div id="logList" className="flex flex-col gap-4">
                            {shop.orders.map((t) => {
                                const st = STATUS[t.status_order] || STATUS.menunggu_pembayaran;
                                const d = new Date(t.tanggal_order).toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                                return (
                                    <article key={t.id_order} className="card trx" data-id={t.id_order}>
                                        <div className="trx-head">
                                            <div>
                                                <div className="trx-id">{t.id_order}</div>
                                                <div className="trx-date">{d}</div>
                                            </div>
                                            <span className={`status ${st.cls}`}>{st.label}</span>
                                        </div>
                                        <ul className="trx-items">
                                            {t.details.map((i, ix) => (
                                                <li key={ix}><span>{i.nama_produk} × {i.jumlah}</span><span>{rp(i.harga_satuan * i.jumlah)}</span></li>
                                            ))}
                                        </ul>
                                        <div className="trx-foot">
                                            <div>
                                                <div className="font-bold">Total: <span className="text-brand-strong">{rp(t.total_harga)}</span></div>
                                                <div className="trx-meta">{t.pay || '—'} · {t.buyer?.nama_lengkap || auth.userById(t.user_id)?.nama_lengkap || 'Tamu'}</div>
                                            </div>
                                            {t.status_order === 'menunggu_pembayaran' && (
                                                <div className="flex gap-2">
                                                    <button className="btn-outline btn-sm" onClick={async () => { if (window.confirm('Batalkan pesanan ini?')) { await shop.cancelOrder(t.id_order); toast('Pesanan dibatalkan, stok dikembalikan'); } }}>Batalkan</button>
                                                    <button className="btn-primary btn-sm" onClick={async () => { await shop.payOrder(t.id_order); toast('Pembayaran berhasil ✅'); }}>Bayar sekarang</button>
                                                </div>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                        {shop.orders.length === 0 && (
                            <div id="logEmpty" className="empty card">
                                <div className="empty-icon">🧾</div>
                                <p className="font-semibold">Belum ada transaksi</p>
                                <p className="text-muted text-sm mt-1">Pesanan yang Anda buat akan tercatat di sini lengkap dengan tanggal dan ID transaksi.</p>
                            </div>
                        )}
                    </section>
                )}

                <section className="mt-14" id="rekom">
                    <h2 className="font-display text-2xl font-bold">Tambah produk ke troli</h2>

                    <div className="mt-5 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
                        <div id="recFilters" className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
                            {REC_CATS.map((c) => (
                                <button key={c} className="chip" data-cat={c} aria-pressed={String(recCat === c)}
                                    onClick={() => setRecCat(c)}>{c === 'All' ? 'Semua' : c}</button>
                            ))}
                        </div>
                        <input id="recSearch" type="search" placeholder="Cari produk..." aria-label="Cari produk" className="search-input w-full md:w-72"
                            value={recQ} onChange={(e) => setRecQ(e.target.value)} />
                    </div>

                    <p id="recCount" className="mt-4 text-sm font-semibold text-muted">Menampilkan {recItems.length} dari {shop.PRODUCTS.length} produk</p>
                    <div id="recGrid" className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                        {recItems.map((p) => prodCard(p, 'rec'))}
                    </div>
                    <p id="recEmpty" className={`text-center py-16 font-semibold text-muted ${recItems.length ? 'hidden' : ''}`}>
                        Produk tidak ditemukan. Coba kata kunci lain atau pilih kategori Semua.
                    </p>
                </section>
            </main>

            <footer className="text-center py-8 text-sm text-muted border-t-[1.5px] border-line">
                © 2026 <span className="font-display font-semibold text-brand-strong">PawCare</span>
            </footer>

            <dialog id="checkoutDialog" ref={dlgRef} className="checkout-modal"
                onClick={(e) => { if (e.target === e.currentTarget) closeDialog(dlgRef.current); }}>
                <form id="checkoutForm" className="modal-body" noValidate onSubmit={submitCheckout}>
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

            <BannerBottom />
        </div>
    )
}
export default Troli
