function Account(){

    return(
        <div>
            <div class="container ContentWrapper">
                <div class="form-box" id="login-box">
                    <div class="header">
                        <h2><i class="fas fa-paw"></i> PawCare</h2>
                        <p>Masuk ke akun Anda</p>
                    </div>
                    <form id="login-form">
                        <div class="input-group">
                            <label htmlFor="login-email">Email</label>
                            <input type="email" id="login-email" required placeholder="Masukkan email"/>
                        </div>
                        <div class="input-group">
                            <label htmlFor="login-password">Password</label>
                            <input type="password" id="login-password" required placeholder="Masukkan password"/>
                        </div>
                        <button type="submit" class="btn">Login</button>
                        <p class="switch-form">Belum punya akun? <a href="#" id="go-to-register">Daftar di sini</a></p>
                    </form>
                </div>

                <div class="form-box hidden" id="register-box">
                    <div class="header">
                        <h2><i class="fas fa-paw"></i> PawCare</h2>
                        <p>Buat akun baru</p>
                    </div>
                    <form id="register-form">
                        <div class="input-group">
                            <label htmlFor="reg-name">Nama Lengkap</label>
                            <input type="text" id="reg-name" required placeholder="Masukkan nama Anda"/>
                        </div>

                        <div class="input-group">
                            <label htmlFor="reg-email">Email</label>
                            <input type="email" id="reg-email" required placeholder="Masukkan email"/>
                        </div>

                        <div class="input-group">
                            <label htmlFor="reg-password">Password</label>
                            <input type="password" id="reg-password" required placeholder="Buat password"/>
                        </div>

                        <div class="input-group">
                            <label htmlFor="reg-role">Daftar Sebagai</label>
                            <select id="reg-role" required>
                                <option value="" disabled selected>-- Pilih Peran --</option>
                                <option value="user">User / Pemilik Hewan</option>
                                <option value="staff_groomer">Staff Groomer</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        <button type="submit" class="btn">Register</button>
                        <p class="switch-form">Sudah punya akun? <a href="#" id="go-to-login">Login di sini</a></p>
                    </form>
                </div>
            </div>
        </div>
    )
}
export default Account