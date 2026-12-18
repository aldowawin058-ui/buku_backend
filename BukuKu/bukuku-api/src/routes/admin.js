const express = require('express');
const { query, withTx } = require('../db');
const { auth, requireAdmin } = require('../middleware/auth');
const { HttpError } = require('../utils/http');
const { poinDariTotal, ubahPoin } = require('../utils/poin');
const { buatNotifikasi } = require('../utils/notifikasi');
const { URUTAN, ambilLengkap, batalkan } = require('../utils/pesanan');

const router = express.Router();
router.use(auth, requireAdmin);

router.get('/pesanan', async (req, res) => {
  const { status } = req.query;
  const params = [];
  let where = '';
  if (status) {
    params.push(status);
    where = 'WHERE p.status = $1';
  }
  const { rows } = await query(
    `SELECT p.id, p.user_id, u.nama AS nama_pelanggan, u.no_hp, p.metode, p.alamat_kirim, p.catatan,
            p.diskon, p.total, p.status, p.created_at
       FROM pesanan p JOIN users u ON u.id = p.user_id ${where} ORDER BY p.id DESC LIMIT 200`,
    params
  );
  const ids = rows.map((r) => r.id);
  const items = ids.length
    ? (
        await query(
          `SELECT i.id, i.pesanan_id, i.buku_id, b.judul, b.penulis, i.jumlah, i.harga_satuan, i.subtotal
             FROM pesanan_item i JOIN buku b ON b.id = i.buku_id WHERE i.pesanan_id = ANY($1) ORDER BY i.id`,
          [ids]
        )
      ).rows
    : [];
  res.json({ pesanan: rows.map((p) => ({ ...p, items: items.filter((i) => i.pesanan_id === p.id) })) });
});

router.put('/pesanan/:id/status', async (req, res) => {
  const baru = req.body?.status;
  if (![...URUTAN, 'Dibatalkan'].includes(baru)) throw new HttpError(400, 'Status tidak valid.');
  await withTx(async (c) => {
    const r = await c.query('SELECT * FROM pesanan WHERE id = $1 FOR UPDATE', [req.params.id]);
    const p = r.rows[0];
    if (!p) throw new HttpError(404, 'Pesanan tidak ditemukan.');
    if (p.status === 'Selesai' || p.status === 'Dibatalkan') {
      throw new HttpError(400, `Pesanan berstatus ${p.status} dan tidak dapat diubah lagi.`);
    }
    if (baru === 'Dibatalkan') return batalkan(c, p, true);
    if (URUTAN.indexOf(baru) <= URUTAN.indexOf(p.status)) {
      throw new HttpError(400, 'Status hanya dapat dimajukan sesuai urutan.');
    }
    await c.query('UPDATE pesanan SET status = $1 WHERE id = $2', [baru, p.id]);
    await c.query('INSERT INTO riwayat_status (pesanan_id, status) VALUES ($1,$2)', [p.id, baru]);
    let pesan = `Status pesanan #${p.id} sekarang: ${baru}.`;
    if (baru === 'Siap') pesan += p.metode === 'kirim' ? ' Buku siap dikirim.' : ' Buku siap diambil di toko.';
    if (baru === 'Selesai') {
      const dapat = poinDariTotal(p.total);
      if (dapat > 0) {
        await ubahPoin(c, p.user_id, p.id, dapat, `Poin dari pesanan #${p.id}`);
        pesan += ` Anda mendapat ${dapat} poin.`;
      }
    }
    await buatNotifikasi(c, p.user_id, p.id, `Pesanan ${baru}`, pesan);
  });
  res.json({ pesanan: await ambilLengkap({ query }, req.params.id) });
});

router.get('/ulasan', async (req, res) => {
  const { rows } = await query(
    `SELECT l.id, l.pesanan_id, l.rating, l.komentar, l.created_at, u.nama AS nama_pelanggan
       FROM ulasan l JOIN users u ON u.id = l.user_id ORDER BY l.id DESC LIMIT 200`
  );
  const avg = await query('SELECT AVG(rating)::float AS rata FROM ulasan');
  res.json({ ulasan: rows, rata_rating: avg.rows[0].rata });
});

router.get('/ringkasan', async (req, res) => {
  const st = await query('SELECT status, COUNT(*)::int AS n FROM pesanan GROUP BY status');
  const per_status = {};
  st.rows.forEach((r) => (per_status[r.status] = r.n));
  const pend = await query("SELECT COALESCE(SUM(total),0)::int AS jumlah FROM pesanan WHERE status = 'Selesai'");
  const pel = await query("SELECT COUNT(*)::int AS n FROM users WHERE role = 'pelanggan'");
  const rat = await query('SELECT AVG(rating)::float AS rata, COUNT(*)::int AS n FROM ulasan');
  res.json({
    ringkasan: {
      per_status,
      pendapatan: pend.rows[0].jumlah,
      total_pelanggan: pel.rows[0].n,
      rata_rating: rat.rows[0].rata,
      jumlah_ulasan: rat.rows[0].n,
    },
  });
});

module.exports = router;
