import './css/Account.css'
import './css/HomeStyle.css'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'
import { Account as AccountScript} from '../js/Account'
function Account(){

    return(
        <div className="container ContentWrapper">
            <BannerTop/>
            <div className="form-box" id="login-box">
                <div className="header">
                    <h2><i className="fas fa-paw"></i> PawCare</h2>
                    <p>Masuk ke akun Anda</p>
                </div>
                <form id="login-form">
                    <div className="input-group">
                        <label htmlFor="login-email">Email</label>
                        <input type="email" id="login-email" required placeholder="Masukkan email"/>
                    </div>
                    <div className="input-group">
                        <label htmlFor="login-password">Password</label>
                        <input type="password" id="login-password" required placeholder="Masukkan password"/>
                    </div>
                    <button type="submit" className="btn">Login</button>
                    <p className="switch-form">Belum punya akun? <a href="#" id="go-to-register">Daftar di sini</a></p>
                </form>
            </div>

            <div className="form-box hidden" id="register-box">
                <div className="header">
                    <h2><i className="fas fa-paw"></i> PawCare</h2>
                    <p>Buat akun baru</p>
                </div>
                <form id="register-form">
                    <div className="input-group">
                        <label htmlFor="reg-name">Nama Lengkap</label>
                        <input type="text" id="reg-name" required placeholder="Masukkan nama Anda"/>
                    </div>

                    <div className="input-group">
                        <label htmlFor="reg-email">Email</label>
                        <input type="email" id="reg-email" required placeholder="Masukkan email"/>
                    </div>

                    <div className="input-group">
                        <label htmlFor="reg-password">Password</label>
                        <input type="password" id="reg-password" required placeholder="Buat password"/>
                    </div>

                    <div className="input-group">
                        <label htmlFor="reg-role">Daftar Sebagai</label>
                        <select id="reg-role" required>
                            <option value="" disabled selected>-- Pilih Peran --</option>
                            <option value="user">User / Pemilik Hewan</option>
                            <option value="staff_groomer">Staff Groomer</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <button type="submit" className="btn">Register</button>
                    <p className="switch-form">Sudah punya akun? <a href="#" id="go-to-login">Login di sini</a></p>
                </form>
            </div>
            <BannerBottom/>
        </div>
    )
}
export default Account