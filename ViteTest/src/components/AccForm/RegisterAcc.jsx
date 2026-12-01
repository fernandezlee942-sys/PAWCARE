import { useState } from 'react';
import { useAuth } from '../../logic/auth.jsx';
import { useToast } from '../../logic/toast.jsx';

// Register menulis ke tabel users: nama_lengkap, email, password_hash,
// no_hp, alamat, user_privilege (enum: admin / customer / staff_groomer)
function RegisterAcc({ onSwitchToLogin }) {
    const auth = useAuth();
    const toast = useToast();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [alamat, setAlamat] = useState('');
    const [role, setRole] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const handleSwitch = (e) => {
        e.preventDefault();
        onSwitchToLogin();
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        const r = await auth.register({
            nama_lengkap: name, email, password,
            no_hp: phone, alamat, user_privilege: role,
        });
        if (!r.ok) return setErrorMsg(r.msg);
        toast('Registrasi berhasil! Silakan login dengan akun baru Anda.');
        onSwitchToLogin();
    };

    return (
        <div className="form-box" id="register-box">

            <div className="header">
                <h2><i className="fas fa-paw"></i> PawCare</h2>
                <p>Buat akun baru</p>
            </div>

            <form id="register-form" onSubmit={handleRegister}>
                {errorMsg && <p className="error-text">{errorMsg}</p>}

                <div className="input-group">
                    <label htmlFor="reg-name">Nama Lengkap</label>
                    <input type="text" id="reg-name" required placeholder="Masukkan nama Anda" value={name} onChange={(e) => setName(e.target.value)} />
                </div>

                <div className="input-group">
                    <label htmlFor="reg-email">Email</label>
                    <input type="email" id="reg-email" required placeholder="Masukkan email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>

                <div className="input-group">
                    <label htmlFor="reg-password">Password</label>
                    <input type="password" id="reg-password" required placeholder="Buat password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>

                <div className="input-group">
                    <label htmlFor="reg-phone">Nomor Handphone</label>
                    <input type="tel" inputMode="numeric" minLength={10} maxLength={15} id="reg-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>

                <div className="input-group">
                    <label htmlFor="reg-alamat">Alamat</label>
                    <input type="text" id="reg-alamat" value={alamat} onChange={(e) => setAlamat(e.target.value)} />
                </div>

                <div className="input-group">
                    <label htmlFor="reg-role">Daftar Sebagai</label>
                    <select id="reg-role" required value={role} onChange={(e) => setRole(e.target.value)}>
                        <option value="" disabled>-- Pilih Peran --</option>
                        <option value="customer">Customer / Pemilik Hewan</option>
                        <option value="staff_groomer">Staff Groomer</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>

                <button type="submit" className="btn">Register</button>
                <p className="switch-form">Sudah punya akun? <a href="#login" id="go-to-login" onClick={handleSwitch}>Login di sini</a></p>
            </form>
        </div>
    );
}

export default RegisterAcc;
