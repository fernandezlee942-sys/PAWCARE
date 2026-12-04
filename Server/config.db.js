import pg from "pg"
import dotenv from "dotenv"

dotenv.config()

export const pool = new pg.Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
})

pool.query("SELECT NOW()")
    .then(() => console.log("PostgreSQL terkoneksi"))
    .catch((err) => console.error("Gagal konek PostgreSQL:", err.message))