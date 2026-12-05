import './css/HomeStyle.css'
import { Link } from 'react-router-dom';
import { webImg } from '../supabase.js';
import GambarWeb from './GambarWeb';

function BannerTop() {
  return (
    <div>
      <header id="Banner">
        <Link to="/">
          <GambarWeb src={webImg('logo1.png')} alt="Logo1" id="Logo1Img" inline />
        </Link>
        <h1 style={{ fontSize: '3vw' }}>Pawcare</h1>

        <div className="TopRightDivBanner">
          <Link to="/#Location">
            <GambarWeb src={webImg('lokasi.png')} alt="Lokasi" id="LokasiImg" inline />
          </Link>
          <Link to="/account">
            <GambarWeb src={webImg('akun.png')} alt="Akun" id="AkunImg" inline />
          </Link>
        </div>
      </header>
    </div>
  )
}
export default BannerTop
