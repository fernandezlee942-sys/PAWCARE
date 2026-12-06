import './css/HomeStyle.css'
import { Link } from 'react-router-dom';
import { useShop } from '../logic/shop.jsx';
import { webImg } from '../supabase.js';
import GambarWeb from './GambarWeb';

function BannerBottom() {
  const { cartCount } = useShop();
  return (
    <div>
      <nav id="BannerBottom">
        <Link to="/layanan">
          <GambarWeb src={webImg('logo2.png')} alt="MainPg" id="MainPgImg" inline />
        </Link>
        <Link to="/troli" className="relative" aria-label="Troli belanja">
          <GambarWeb src={webImg('Troli.png')} alt="Troli" id="TroliImg" inline />
          {cartCount > 0 && (
            <span className="cart-badge absolute -top-1 -right-2 min-w-5 h-5 px-1 rounded-full bg-brand text-on-brand text-[11px] font-bold flex items-center justify-center">{cartCount}</span>
          )}
        </Link>
        <Link to="/">
          <GambarWeb src={webImg('home.png')} alt="Home" id="HomeImg" inline />
        </Link>
        <Link to="/vet">
          <GambarWeb src={webImg('layanan.png')} alt="Layanan" id="LayananImg" inline />
        </Link>
        <Link to="/#Contact">
          <GambarWeb src={webImg('contactperson.png')} alt="Contact" id="ContactImg" inline />
        </Link>
      </nav>
    </div>
  )

}
export default BannerBottom
