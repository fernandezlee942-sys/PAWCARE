import { useState } from 'react';
import { useAuth } from '../../logic/auth.jsx';
import { useToast } from '../../logic/toast.jsx';

// Login memanggil fungsi login_user() di database lewat logic/auth.jsx
function Login({ onSwitchToRegister }) {
    const auth = useAuth();
    const toast = useToast();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const handleSwitch = (e) => {
        e.preventDefault();
        onSwitchToRegister();
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        const r = await auth.login(email, password);
        if (!r.ok) return setErrorMsg(r.msg);
        toast(`Selamat datang kembali, ${r.user.nama_lengkap}!`);
    };

    return (
        <div className="form-box" id="login-box">
            <div className="header">
                <h2><i className="fas fa-paw"></i> PawCare</h2>
                <p>Masuk ke akun Anda</p>
            </div>
            <form id="login-form" onSubmit={handleLogin}>
                {errorMsg && <p className="error-text">{errorMsg}</p>}
                <div className="input-group">
                    <label htmlFor="login-email">Email</label>
                    <input type="email" id="login-email" required placeholder="Masukkan email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="input-group">
                    <label htmlFor="login-password">Password</label>
                    <input type="password" id="login-password" required placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <button type="submit" className="btn">Login</button>
                <p className="switch-form">Belum punya akun? <a href="#register" id="go-to-register" onClick={handleSwitch}>Daftar di sini</a></p>
                <p className="switch-form">Akun demo: budi@gmail.com / password123 (customer), andi@gmail.com / password123 (admin)</p>
            </form>
        </div>
    );
}

export default Login;
