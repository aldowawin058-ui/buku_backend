const express = require('express');
const { query } = require('../db');
const { auth, requirePelanggan } = require('../middleware/auth');
const { HttpError } = require('../utils/http');
const { publicUser } = require('../utils/user');

const router = express.Router();
router.use(auth);

router.put('/', async (req, res) => {
  const { nama, alamat, no_hp } = req.body || {};
  if (!nama?.trim()) throw new HttpError(400, 'Nama tidak boleh kosong.');
  const { rows } = await query(
    'UPDATE users SET nama=$1, alamat=$2, no_hp=$3 WHERE id=$4 RETURNING id, nama, email, role, alamat, no_hp, poin',
    [nama.trim(), alamat?.trim() || null, no_hp?.trim() || null, req.user.id]
  );
  res.json({ user: publicUser(rows[0]) });
});

// Menghapus akun ikut menghapus pesanan, ulasan, notifikasi, dan poin (ON DELETE CASCADE).
router.delete('/', requirePelanggan, async (req, res) => {
  await query('DELETE FROM users WHERE id = $1', [req.user.id]);
  res.json({ ok: true });
});

module.exports = router;
