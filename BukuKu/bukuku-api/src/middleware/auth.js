const jwt = require('jsonwebtoken');
const { query } = require('../db');
const { HttpError } = require('../utils/http');

// Memverifikasi token JWT lalu memuat pengguna dari database.
async function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipe, token] = header.split(' ');
  if (tipe !== 'Bearer' || !token) throw new HttpError(401, 'Token tidak ditemukan. Silakan login.');
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Sesi berakhir. Silakan login ulang.');
  }
  const { rows } = await query(
    'SELECT id, nama, email, role, alamat, no_hp, poin FROM users WHERE id = $1',
    [payload.id]
  );
  if (!rows[0]) throw new HttpError(401, 'Akun tidak ditemukan. Silakan login ulang.');
  req.user = rows[0];
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') throw new HttpError(403, 'Akses khusus admin.');
  next();
}

function requirePelanggan(req, res, next) {
  if (req.user.role !== 'pelanggan') throw new HttpError(403, 'Fitur ini khusus pelanggan.');
  next();
}

module.exports = { auth, requireAdmin, requirePelanggan };
