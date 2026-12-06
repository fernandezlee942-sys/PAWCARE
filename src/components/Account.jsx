import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './css/Account.css';
import './css/HomeStyle.css';
import BannerBottom from './BannerBottom';
import BannerTop from './BannerTop';
import RegisterAcc from './Form/RegisterForm.jsx';
import AvatarCropForm from './Form/AvatarCropForm.jsx';
import { openDialog } from '../logic/utils.js';
import Login from './Form/LoginForm.jsx';
import Pets from './Pets.jsx';
import LoadingCat from './LoadingCat.jsx';
import { useAuth } from '../logic/auth.jsx';
import { useShop } from '../logic/shop.jsx';
import { usePets } from '../logic/pets.jsx';
import { useToast } from '../logic/toast.jsx';

const ROLE_LABEL = { admin: 'Admin', customer: 'Customer / Pemilik Hewan', staff_groomer: 'Staff Groomer' };

function Account() {
  const { user } = useAuth();
  const [isRegister, setIsRegister] = useState(false);

  return (
    <div className="ContentWrapper">
      <BannerTop />
      {user
        ? <Profil />
        : (
          <div className="acc-auth-wrap">
            <div className="container">
              {isRegister
                ? <RegisterAcc onSwitchToLogin={() => setIsRegister(false)} />
                : <Login onSwitchToRegister={() => setIsRegister(true)} />}
            </div>
          </div>
        )}
      <BannerBottom />
    </div>
  );
}

/* tampilan setelah login: profil user (foto dari Supabase
    Storage), daftar hewan (components/Pets.jsx), langganan */
function Profil() {
  const { user: u, logout, uploadAvatar } = useAuth();
  const shop = useShop();
  const pets = usePets();
  const toast = useToast();
  const mySubs = shop.subs.auto_subscriptions.filter((s) => s.user_id === u.id_user);
  const inisial = (u.nama_lengkap || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  /* Foto yang gagal dimuat dari Storage diganti inisial.
      URL yang gagal dicatat supaya URL baru dari unggahan
      berikutnya tetap dicoba tampil lagi. */
  const [urlGagal, setUrlGagal] = useState(null);

  /* foto terpilih tidak langsung diunggah: dibuka dulu di dialog
      potong (AvatarCropForm) supaya user bisa menggeser & zoom */
  const [cropFile, setCropFile] = useState(null);
  const cropDlgRef = useRef(null);

  function pilihFoto(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCropFile(file);
  }

  useEffect(() => {
    if (cropFile) openDialog(cropDlgRef.current);
  }, [cropFile]);

  async function simpanCrop(file) {
    const r = await uploadAvatar(file);
    toast(r.ok ? 'Foto profil berhasil diperbarui.' : r.msg);
    return r.ok;
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 pb-16 w-full">
      <LoadingCat show={!shop.catalogReady || !pets.petsReady} />
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          {u.avatar_url && u.avatar_url !== urlGagal
            ? <img src={u.avatar_url} alt={'Foto profil ' + u.nama_lengkap} className="w-20 h-20 rounded-full object-cover border-[1.5px] border-line" onError={() => setUrlGagal(u.avatar_url)} />
            : <div className="w-20 h-20 rounded-full bg-brand text-on-brand flex items-center justify-center font-display text-2xl font-bold" aria-hidden="true">{inisial}</div>}
          <div className="min-w-0">
            <span className="tag">{ROLE_LABEL[u.user_privilege] || u.user_privilege}</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2">{u.nama_lengkap}</h2>
            <p className="mt-1 text-muted">{u.email}{u.no_hp ? ' · ' + u.no_hp : ''}</p>
            {u.alamat && <p className="text-muted">{u.alamat}</p>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <label className="px-5 py-2.5 rounded-full font-bold btn-ghost cursor-pointer">
            Ganti foto profil
            <input type="file" accept="image/*" className="hidden" onChange={pilihFoto} />
          </label>
          <Link to="/vet#riwayat" className="btn-ghost px-5 py-2.5 rounded-full font-bold">Riwayat booking saya</Link>
          {u.user_privilege === 'admin' && (
            <Link to="/admin" className="px-5 py-2.5 rounded-full font-bold bg-brand text-on-brand">Panel Admin</Link>
          )}
          {(u.user_privilege === 'staff_groomer' || u.user_privilege === 'admin') && (
            <Link to="/staff" className="px-5 py-2.5 rounded-full font-bold bg-brand text-on-brand">Panel Staff</Link>
          )}
          {(u.user_privilege === 'vet' || u.user_privilege === 'admin') && (
            <Link to="/panel-vet" className="px-5 py-2.5 rounded-full font-bold bg-brand text-on-brand">Panel Vet</Link>
          )}
          <button type="button" className="px-5 py-2.5 rounded-full font-bold btn-ghost"
            onClick={() => { logout(); toast('Sampai jumpa!'); }}>Logout</button>
        </div>
      </div>

      <AvatarCropForm dlgRef={cropDlgRef} file={cropFile} onSave={simpanCrop} onClose={() => setCropFile(null)} />

      <Pets />

      {mySubs.length > 0 && (
        <>
          <h3 className="font-display text-2xl font-bold mt-10">Langganan saya</h3>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {mySubs.map((s) => {
              const d = shop.subs.subscription_details.find((x) => x.subscription_id === s.id_subscription);
              const p = d ? shop.prodByVariant(d.variant_id) : null;
              return (
                <article key={s.id_subscription} className="card p-5">
                  <span className="tag">{s.status_langganan}</span>
                  <h4 className="mt-2 font-display text-xl font-semibold">{p?.nama_produk || 'Produk'}</h4>
                  <p className="mt-1 text-sm text-muted">{s.frekuensi_pengiriman} · {d?.jumlah || 1} item<br />Kirim berikutnya: {s.next_delivery_date}</p>
                </article>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}

export default Account;
