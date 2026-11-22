function BannerTop(){
    return(
        <div>
            <header id="Banner">
                <img src="logo/logo1.png" alt="Logo1" id="Logo1Img"/>
                <h1 style={{ fontSize: '3vw' }}>Pawcare</h1>
                
                <div class="TopRightDivBanner">
                    <a href="#Location">
                        <img src="logo/lokasi.png" alt="Lokasi" id="LokasiImg"/>
                    </a>
                    <a href="Account.html">
                        <img src="logo/akun.png" alt="Akun" id="AkunImg"/>
                    </a>
                </div>
            </header>            
        </div>
    )
}
export default BannerTop

