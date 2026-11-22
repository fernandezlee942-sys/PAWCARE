function Login(){
    return(
        <div className="form-box" id="login-box">
            <div className="header">
                <h2><i className="fas fa-paw"></i> PawCare</h2>
                <p>Masuk ke akun Anda</p>
            </div>

            {/* login */}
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
    )
}

export default Login
