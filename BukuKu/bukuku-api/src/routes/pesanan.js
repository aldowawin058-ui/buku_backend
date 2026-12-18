const express = require('express');
const { query, withTx } = require('../db');
const { auth, requirePelanggan } = require('../middleware/auth');
const { HttpError } = require('../utils/http');
const { hitungTotal } = require('../utils/hitungTotal');
const { ubahPoin } = require('../utils/poin');
const { buatNotifikasi } = require('../utils/notifikasi');
const { ambilLengkap, batalkan } = require('../utils/pesanan');

const router = express.Router();
router.use(auth, requirePelanggan);

// Buat pesanan: harga, stok, dan total dihitung ulang di server.
router.post('/', async (req, res) => {
  const { items, metode, alamat_kirim, catatan, promo_id } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, 'Pilih minimal satu buku.');
  if (!['kirim', 'ambil'].includes(metode)) throw new HttpError(400, 'Metode harus kirim atau ambil.');
  if (metode === 'kirim' && !alamat_kirim?.trim()) throw new HttpError(400, 'Alamat pengiriman wajib diisi.');

  const gabung = new Map();
  for (const it of items) {
    const id = Number(it.buku_id);
    const jumlah = Number(it.jumlah);
    if (!Number.isInteger(id) || !Number.isInteger(jumlah) || jumlah <= 0 || jumlah > 100) {
      throw new HttpError(400, 'Data buku atau jumlah tidak valid (jumlah harus bilangan bulat 1-100).');
    }
    gabung.set(id, (gabung.get(id) || 0) + jumlah);
  }

  const id = await withTx(async (c) => {
    // FOR UPDATE mengunci baris buku agar stok tidak dipesan ganda oleh pelanggan lain.
    const bk = await c.query('SELECT * FROM buku WHERE id = ANY($1) AND aktif ORDER BY id FOR UPDATE', [[...gabung.keys()]]);
    if (bk.rows.length !== gabung.size) throw new HttpError(400, 'Ada buku yang tidak tersedia.');
    const baris = bk.rows.map((b) => {
      const jumlah = gabung.get(b.id);
      if (jumlah > b.stok) {
        throw new HttpError(400, b.stok > 0 ? `Stok "${b.judul}" tersisa ${b.stok}.` : `Stok "${b.judul}" habis.`);
      }
      return { buku_id: b.id, jumlah, harga_satuan: b.harga, subtotal: b.harga * jumlah };
    });

    let promo = null;
    if (promo_id) {
      const p = await c.query('SELECT * FROM promo WHERE id = $1 AND aktif', [promo_id]);
      promo = p.rows[0];
      if (!promo) throw new HttpError(400, 'Promo tidak tersedia.');
      const u = await c.query('SELECT poin FROM users WHERE id = $1 FOR UPDATE', [req.user.id]);
      if (u.rows[0].poin < promo.poin_dibutuhkan) throw new HttpError(400, 'Poin Anda belum cukup untuk promo ini.');
    }

    const { diskon, total } = hitungTotal(baris, promo);
    const ins = await c.query(
      `INSERT INTO pesanan (user_id, promo_id, metode, alamat_kirim, catatan, diskon, total)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [req.user.id, promo ? promo.id : null, metode, metode === 'kirim' ? alamat_kirim.trim() : null, catatan?.trim() || null, diskon, total]
    );
    const pid = ins.rows[0].id;
    for (const b of baris) {
      await c.query(
        'INSERT INTO pesanan_item (pesanan_id, buku_id, jumlah, harga_satuan, subtotal) VALUES ($1,$2,$3,$4,$5)',
        [pid, b.buku_id, b.jumlah, b.harga_satuan, b.subtotal]
      );
      await c.query('UPDATE buku SET stok = stok - $1 WHERE id = $2', [b.jumlah, b.buku_id]);
    }
    await c.query("INSERT INTO riwayat_status (pesanan_id, status) VALUES ($1, 'Diterima')", [pid]);
    if (promo) await ubahPoin(c, req.user.id, pid, -promo.poin_dibutuhkan, `Menukar poin untuk ${promo.nama} (pesanan #${pid})`);
    await buatNotifikasi(c, req.user.id, pid, 'Pesanan diterima', `Pesanan #${pid} sudah kami terima. Total ${total.toLocaleString('id-ID')} rupiah.`);
    return pid;
  });

  res.status(201).json({ pesanan: await ambilLengkap({ query }, id) });
});

router.get('/', async (req, res) => {
  const { rows } = await query(
    'SELECT id, user_id, metode, alamat_kirim, catatan, diskon, total, status, created_at FROM pesanan WHERE user_id = $1 ORDER BY id DESC',
    [req.user.id]
  );
  res.json({ pesanan: rows });
});

router.get('/:id', async (req, res) => {
  const p = await ambilLengkap({ query }, req.params.id);
  if (!p || p.user_id !== req.user.id) throw new HttpError(404, 'Pesanan tidak ditemukan.');
  res.json({ pesanan: p });
});

router.put('/:id/batal', async (req, res) => {
  await withTx(async (c) => {
    const r = await c.query('SELECT * FROM pesanan WHERE id = $1 AND user_id = $2 FOR UPDATE', [req.params.id, req.user.id]);
    const p = r.rows[0];
    if (!p) throw new HttpError(404, 'Pesanan tidak ditemukan.');
    if (p.status !== 'Diterima') throw new HttpError(400, 'Pesanan hanya bisa dibatalkan saat berstatus Diterima.');
    await batalkan(c, p, false);
  });
  res.json({ pesanan: await ambilLengkap({ query }, req.params.id) });
});

// Ulasan: hanya untuk pesanan Selesai, satu kali per pesanan.
router.post('/:id/ulasan', async (req, res) => {
  const rating = Number(req.body?.rating);
  const komentar = req.body?.komentar?.trim() || null;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Rating harus 1 sampai 5.');
  const r = await query('SELECT id, status FROM pesanan WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
  if (!r.rows[0]) throw new HttpError(404, 'Pesanan tidak ditemukan.');
  if (r.rows[0].status !== 'Selesai') throw new HttpError(400, 'Ulasan hanya bisa diberikan setelah pesanan selesai.');
  try {
    const ins = await query(
      'INSERT INTO ulasan (pesanan_id, user_id, rating, komentar) VALUES ($1,$2,$3,$4) RETURNING *',
      [req.params.id, req.user.id, rating, komentar]
    );
    res.status(201).json({ ulasan: ins.rows[0] });
  } catch (e) {
    if (e.code === '23505') throw new HttpError(409, 'Pesanan ini sudah Anda ulas.');
    throw e;
  }
});

module.exports = router;
