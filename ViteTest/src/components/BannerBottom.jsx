import './css/HomeStyle.css'
import { Link } from 'react-router-dom';

function BannerBottom(){
    return(
        <div>
            <nav id="BannerBottom">
                <Link to="/layanan">
                    <img src="/logo/logo2.png" alt="MainPg" id="MainPgImg" />
                </Link>
                <Link to="/#produk">
                    <img src="/logo/Troli.png" alt="Troli" id="TroliImg" />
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