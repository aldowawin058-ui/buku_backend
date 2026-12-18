const { Pool } = require('pg');

const url = process.env.DATABASE_URL || '';
const lokal = /localhost|127\.0\.0\.1/.test(url);

const pool = new Pool({
  connectionString: url,
  ssl: lokal ? false : { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 15000,
});

// Neon menutup koneksi yang menganggur; tanpa handler ini proses bisa berhenti.
pool.on('error', (e) => console.error('Koneksi database terputus:', e.message));

const query = (text, params) => pool.query(text, params);

// Menjalankan beberapa query dalam satu transaksi.
async function withTx(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hasil = await fn(client);
    await client.query('COMMIT');
    return hasil;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

const SKEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'pelanggan' CHECK (role IN ('pelanggan','admin')),
  alamat TEXT,
  no_hp TEXT,
  poin INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS buku (
  id SERIAL PRIMARY KEY,
  judul TEXT NOT NULL,
  penulis TEXT NOT NULL,
  kategori TEXT NOT NULL DEFAULT 'Umum',
  deskripsi TEXT,
  harga INTEGER NOT NULL CHECK (harga > 0),
  stok INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0),
  aktif BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS promo (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  poin_dibutuhkan INTEGER NOT NULL CHECK (poin_dibutuhkan > 0),
  potongan INTEGER NOT NULL CHECK (potongan > 0),
  aktif BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS pesanan (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  promo_id INTEGER REFERENCES promo(id) ON DELETE SET NULL,
  metode TEXT NOT NULL CHECK (metode IN ('kirim','ambil')),
  alamat_kirim TEXT,
  catatan TEXT,
  diskon INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Diterima'
    CHECK (status IN ('Diterima','Diproses','Dikemas','Siap','Selesai','Dibatalkan')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS pesanan_item (
  id SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  buku_id INTEGER NOT NULL REFERENCES buku(id),
  jumlah INTEGER NOT NULL CHECK (jumlah > 0),
  harga_satuan INTEGER NOT NULL,
  subtotal INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS riwayat_status (
  id SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  waktu TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS ulasan (
  id SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL UNIQUE REFERENCES pesanan(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  komentar TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS notifikasi (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pesanan_id INTEGER REFERENCES pesanan(id) ON DELETE CASCADE,
  judul TEXT NOT NULL,
  pesan TEXT NOT NULL,
  dibaca BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS poin_log (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pesanan_id INTEGER REFERENCES pesanan(id) ON DELETE SET NULL,
  jumlah INTEGER NOT NULL,
  keterangan TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pesanan_user ON pesanan(user_id);
CREATE INDEX IF NOT EXISTS idx_item_pesanan ON pesanan_item(pesanan_id);
CREATE INDEX IF NOT EXISTS idx_notif_user ON notifikasi(user_id);
CREATE INDEX IF NOT EXISTS idx_poin_user ON poin_log(user_id);
`;

let siap = null;
// Membuat tabel jika belum ada. Hasilnya disimpan agar hanya berjalan sekali per instance server.
function initDb() {
  if (!siap) {
    siap = pool.query(SKEMA).catch((e) => {
      siap = null; // izinkan percobaan ulang pada permintaan berikutnya
      throw e;
    });
  }
  return siap;
}

module.exports = { pool, query, withTx, initDb };
