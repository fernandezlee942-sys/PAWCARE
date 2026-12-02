const express = require("express");
const pool = require("./db");
require("dotenv").config();

const app = express();
app.use(express.json());


app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "connected" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});


app.get("/api/products", async (req, res) => {
  try {
    const q = (req.query.q || "").trim().toLowerCase();
    if (q) {
      const { rows } = await pool.query(
        `SELECT * FROM products
         WHERE LOWER(name) LIKE $1 OR LOWER(array_to_string(cats, ' ')) LIKE $1
         ORDER BY id DESC`,
        [`%${q}%`]
      );
      return res.json(rows);
    }
    const { rows } = await pool.query("SELECT * FROM products ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



app.post("/api/products", async (req, res) => {
  try {
    const { name, price = 0, stock = 0, cats = [], img = null, emoji = "🐾" } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Field 'name' wajib diisi" });
    }

    const catArray = Array.isArray(cats) ? cats : String(cats).split(",").map(s => s.trim()).filter(Boolean);

    const { rows } = await pool.query(
      `INSERT INTO products (name, price, stock, cats, img, emoji)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name.trim(), Number(price), Number(stock), catArray, img, emoji]
    );

    res.status(201).json({ message: "Produk tersimpan", data: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server jalan di http://localhost:${port}`);
});