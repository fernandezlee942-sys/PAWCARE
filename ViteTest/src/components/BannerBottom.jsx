import './css/HomeStyle.css'
import { Link } from 'react-router-dom';
import { useShop } from '../logic/shop.jsx';

function BannerBottom() {
    const { cartCount } = useShop();
    return (
        <div>
            <nav id="BannerBottom">
                <Link to="/layanan">
                    <img src="/logo/logo2.png" alt="MainPg" id="MainPgImg" />
                </Link>
                <Link to="/troli" className="relative" aria-label="Troli belanja">
                    <img src="/logo/Troli.png" alt="Troli" id="TroliImg" />
                    {cartCount > 0 && (
                        <span className="cart-badge absolute -top-1 -right-2 min-w-5 h-5 px-1 rounded-full bg-brand text-on-brand text-[11px] font-bold flex items-center justify-center">{cartCount}</span>
                    )}
                </Link>
                <Link to="/">
                    <img src="/logo/home.png" alt="Home" id="HomeImg" />
                </Link>
                <Link to="/vet">
                    <img src="/logo/layanan.png" alt="Layanan" id="LayananImg" />
                </Link>
                <Link to="/#Contact">
                    <img src="/logo/contactperson.png" alt="Contact" id="ContactImg" />
                </Link>
            </nav>
        </div>
    )

}
export default BannerBottom
