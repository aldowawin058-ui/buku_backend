const express = require('express');
const { query } = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const { rows } = await query(
    'SELECT id, pesanan_id, judul, pesan, dibaca, created_at FROM notifikasi WHERE user_id = $1 ORDER BY id DESC LIMIT 100',
    [req.user.id]
  );
  res.json({ notifikasi: rows, belum_dibaca: rows.filter((n) => !n.dibaca).length });
});

// route tetap harus didaftarkan sebelum route berparameter
router.put('/baca-semua', async (req, res) => {
  await query('UPDATE notifikasi SET dibaca = TRUE WHERE user_id = $1', [req.user.id]);
  res.json({ ok: true });
});

router.put('/:id/baca', async (req, res) => {
  await query('UPDATE notifikasi SET dibaca = TRUE WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
  res.json({ ok: true });
});

module.exports = router;
