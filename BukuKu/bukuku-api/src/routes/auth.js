const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../db');
const { auth } = require('../middleware/auth');
const { HttpError } = require('../utils/http');
const { publicUser } = require('../utils/user');

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

router.post('/register', async (req, res) => {
  const { nama, email, password, alamat, no_hp } = req.body || {};
  if (!nama?.trim() || !email?.trim() || !password) throw new HttpError(400, 'Nama, email, dan kata sandi wajib diisi.');
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) throw new HttpError(400, 'Format email tidak valid.');
  if (String(password).length < 6) throw new HttpError(400, 'Kata sandi minimal 6 karakter.');
  const hash = bcrypt.hashSync(String(password), 10);
  try {
    const { rows } = await query(
      `INSERT INTO users (nama, email, password_hash, alamat, no_hp)
       VALUES ($1,$2,$3,$4,$5) RETURNING id, nama, email, role, alamat, no_hp, poin`,
      [nama.trim(), email.trim().toLowerCase(), hash, alamat?.trim() || null, no_hp?.trim() || null]
    );
    res.status(201).json({ token: signToken(rows[0]), user: publicUser(rows[0]) });
  } catch (e) {
    if (e.code === '23505') throw new HttpError(409, 'Email sudah terdaftar.');
    throw e;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) throw new HttpError(400, 'Email dan kata sandi wajib diisi.');
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [String(email).trim().toLowerCase()]);
  const user = rows[0];
  if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
    throw new HttpError(401, 'Email atau kata sandi salah.');
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get('/me', auth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;
