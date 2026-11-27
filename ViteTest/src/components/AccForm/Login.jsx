import { useState } from 'react';
import { supabase } from '../../utils/supabase';

function Login({ onSwitchToRegister }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleSwitch = (e) => {
        e.preventDefault();
        onSwitchToRegister();
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');

        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            setErrorMsg(error.message);
            setLoading(false);
            return;
        }
        let userName = data.user?.user_metadata?.full_name || data.user?.email || '';
        let userRole = data.user?.user_metadata?.role || 'user';

        if (data.user?.id) {
            const { data: profile } = await supabase.from('profiles').select('full_name, role').eq('id', data.user.id).single();
                if (profile) {
                    userName = profile.full_name || userName;
                    userRole = profile.role || userRole;
                }
        }

        localStorage.setItem('userName', userName);
        localStorage.setItem('userRole', userRole);
        setLoading(false);
        alert(`Selamat datang kembali, ${userName} (${userRole})!`);
        window.location.href = 'index.html';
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
            <button type="submit" className="btn" disabled={loading}>{loading ? 'Memproses...' : 'Login'}</button>
            <p className="switch-form">Belum punya akun? <a href="#register" id="go-to-register" onClick={handleSwitch}>Daftar di sini</a></p>
        </form>
    </div>
  );
}

export default Login;