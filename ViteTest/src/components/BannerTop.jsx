import './css/HomeStyle.css'
import { Link } from 'react-router-dom';

function BannerTop(){
    return(
        <div>
            <header id="Banner">
                <Link to="/">
                    <img src="/logo/logo1.png" alt="Logo1" id="Logo1Img" />
                </Link>
                <h1 style={{ fontSize: '3vw' }}>Pawcare</h1>

                <div className="TopRightDivBanner">
                    <Link to="/#Location">
                        <img src="/logo/lokasi.png" alt="Lokasi" id="LokasiImg" />
                    </Link>
                    <Link to="/account">
                        <img src="/logo/akun.png" alt="Akun" id="AkunImg" />
                    </Link>
                </div>
            </header>            
        </div>
    )
}
export default BannerTop

