const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.static(__dirname)); // Melayani file frontend (HTML, CSS, JS)

// Konfigurasi Koneksi PostgreSQL (Sesuaikan dengan settingan komputermu)
const pool = new Pool({
    user: 'postgres',          // Username database kamu
    host: 'localhost',         // Host database
    database: 'db_pawcare',    // Ganti dengan nama database kamu
    password: 'passwordku',    // Password database kamu
    port: 5432,                // Port default PostgreSQL
});

// Test koneksi database saat server dinyalakan
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Koneksi ke database PostgreSQL gagal:', err.message);
    } else {
        console.log('Berhasil terhubung ke database PostgreSQL pada:', res.rows[0].now);
    }
});

// ==========================================
// 1. ENDPOINT REGISTER
// ==========================================
app.post('/api/register', async (req, res) => {
    const { nama_lengkap, email, password, no_hp, alamat, user_privilege = 'customer' } = req.body;

    try {
        // Cek apakah email sudah terdaftar di tabel users
        const checkUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (checkUser.rows.length > 0) {
            return res.status(400).json({ success: false, message: 'Email sudah terdaftar!' });
        }

        // Enkripsi password menggunakan bcrypt (sesuai catatan -- npm install bcrypt)
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);

        // Simpan data ke database sesuai struktur tabel users
        const insertQuery = `
            INSERT INTO users (nama_lengkap, email, password_hash, no_hp, alamat, user_privilege, status_akun) 
            VALUES ($1, $2, $3, $4, $5, $6, 'aktif')
            RETURNING id_user, nama_lengkap, email, user_privilege;
        `;
        
        const newUser = await pool.query(insertQuery, [
            nama_lengkap, 
            email, 
            password_hash, 
            no_hp || null, 
            alamat || null, 
            user_privilege
        ]);

        res.status(201).json({ 
            success: true, 
            message: 'Pendaftaran berhasil!', 
            user: newUser.rows[0] 
        });

    } catch (err) {
        console.error('Error Register:', err.message);
        res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
    }
});

// ==========================================
// 2. ENDPOINT LOGIN
// ==========================================
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Cari user berdasarkan email
        const query = 'SELECT * FROM users WHERE email = $1';
        const result = await pool.query(query, [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Email atau password salah!' });
        }

        const user = result.rows[0];

        // Cek status akun (pastikan aktif)
        if (user.status_akun === 'nonaktif') {
            return res.status(403).json({ success: false, message: 'Akun Anda telah dinonaktifkan.' });
        }

        // Cocokkan password yang diinput dengan password_hash di database menggunakan bcrypt
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: 'Email atau password salah!' });
        }

        // Update last_login user ke waktu sekarang
        await pool.query('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id_user = $1', [user.id_user]);

        // Login berhasil, kirim data profil (tanpa password_hash)
        res.json({ 
            success: true, 
            message: 'Login berhasil!', 
            user: { 
                id_user: user.id_user,
                nama_lengkap: user.nama_lengkap, 
                email: user.email, 
                user_privilege: user.user_privilege,
                no_hp: user.no_hp
            } 
        });

    } catch (err) {
        console.error('Error Login:', err.message);
        res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
    }
});

// ==========================================
// 3. MENJALANKAN SERVER
// ==========================================
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server PawCare berjalan di http://localhost:${PORT}`);
});