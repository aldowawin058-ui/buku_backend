const express = require('express');
const { query } = require('../db');
const { auth, requireAdmin } = require('../middleware/auth');
const { HttpError } = require('../utils/http');

const router = express.Router();
router.use(auth);

function validasi(body) {
  const { judul, penulis, kategori, deskripsi, harga, stok } = body || {};
  const h = Number(harga);
  const s = stok === undefined || stok === '' ? 0 : Number(stok);
  if (!judul?.trim()) throw new HttpError(400, 'Judul buku wajib diisi.');
  if (!penulis?.trim()) throw new HttpError(400, 'Nama penulis wajib diisi.');
  if (!Number.isInteger(h) || h <= 0) throw new HttpError(400, 'Harga harus berupa angka bulat lebih dari 0.');
  if (!Number.isInteger(s) || s < 0) throw new HttpError(400, 'Stok harus berupa angka bulat 0 atau lebih.');
  return {
    judul: judul.trim(),
    penulis: penulis.trim(),
    kategori: kategori?.trim() || 'Umum',
    deskripsi: deskripsi?.trim() || null,
    harga: h,
    stok: s,
  };
}

router.get('/', async (req, res) => {
  const semua = req.user.role === 'admin' && req.query.semua === '1';
  const { rows } = await query(
    `SELECT id, judul, penulis, kategori, deskripsi, harga, stok, aktif FROM buku ${semua ? '' : 'WHERE aktif'} ORDER BY id`
  );
  res.json({ buku: rows });
});

router.post('/', requireAdmin, async (req, res) => {
  const v = validasi(req.body);
  const { rows } = await query(
    'INSERT INTO buku (judul, penulis, kategori, deskripsi, harga, stok) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [v.judul, v.penulis, v.kategori, v.deskripsi, v.harga, v.stok]
  );
  res.status(201).json({ buku: rows[0] });
});

router.put('/:id', requireAdmin, async (req, res) => {
  const v = validasi(req.body);
  const aktif = req.body.aktif === undefined ? true : Boolean(req.body.aktif);
  const { rows } = await query(
    `UPDATE buku SET judul=$1, penulis=$2, kategori=$3, deskripsi=$4, harga=$5, stok=$6, aktif=$7 WHERE id=$8 RETURNING *`,
    [v.judul, v.penulis, v.kategori, v.deskripsi, v.harga, v.stok, aktif, req.params.id]
  );
  if (!rows[0]) throw new HttpError(404, 'Buku tidak ditemukan.');
  res.json({ buku: rows[0] });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { rowCount } = await query('DELETE FROM buku WHERE id = $1', [req.params.id]);
    if (!rowCount) throw new HttpError(404, 'Buku tidak ditemukan.');
    res.json({ message: 'Buku dihapus.' });
  } catch (e) {
    if (e.code === '23503') {
      // sudah pernah dipesan: nonaktifkan agar riwayat pesanan tetap utuh
      await query('UPDATE buku SET aktif = FALSE WHERE id = $1', [req.params.id]);
      return res.json({ message: 'Buku sudah pernah dipesan, sehingga hanya dinonaktifkan.' });
    }
    throw e;
  }
});

module.exports = router;
