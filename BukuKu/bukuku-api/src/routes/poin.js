const express = require('express');
const { query } = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/poin', async (req, res) => {
  const { rows } = await query(
    'SELECT id, jumlah, keterangan, created_at FROM poin_log WHERE user_id = $1 ORDER BY id DESC LIMIT 50',
    [req.user.id]
  );
  res.json({ poin: req.user.poin, riwayat: rows });
});

router.get('/promo', async (req, res) => {
  const { rows } = await query(
    'SELECT id, nama, poin_dibutuhkan, potongan FROM promo WHERE aktif ORDER BY poin_dibutuhkan'
  );
  res.json({ promo: rows });
});

module.exports = router;
