require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'BukuKu API', waktu: new Date().toISOString() });
});

// Pastikan tabel sudah dibuat sebelum route lain berjalan.
app.use(async (req, res, next) => {
  try {
    await initDb();
    next();
  } catch (e) {
    console.error('Gagal terhubung ke database:', e.message);
    res.status(503).json({ message: 'Database tidak dapat diakses. Periksa DATABASE_URL.' });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/buku', require('./routes/buku'));
app.use('/api/pesanan', require('./routes/pesanan'));
app.use('/api', require('./routes/poin'));
app.use('/api/notifikasi', require('./routes/notifikasi'));
app.use('/api/profil', require('./routes/profil'));
app.use('/api/admin', require('./routes/admin'));

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`BukuKu API berjalan di http://localhost:${port}`));
}

module.exports = app;
