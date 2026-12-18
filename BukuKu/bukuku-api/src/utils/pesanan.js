const { HttpError } = require('./http');
const { buatNotifikasi } = require('./notifikasi');
const { ubahPoin } = require('./poin');

const URUTAN = ['Diterima', 'Diproses', 'Dikemas', 'Siap', 'Selesai'];

// Ambil pesanan beserta item, riwayat status, dan ulasan.
async function ambilLengkap(c, id) {
  const { rows } = await c.query(
    `SELECT p.id, p.user_id, u.nama AS nama_pelanggan, u.no_hp, p.metode, p.alamat_kirim, p.catatan,
            p.diskon, p.total, p.status, p.created_at
       FROM pesanan p JOIN users u ON u.id = p.user_id WHERE p.id = $1`,
    [id]
  );
  if (!rows[0]) return null;
  const pesanan = rows[0];
  const items = await c.query(
    `SELECT i.id, i.buku_id, b.judul, b.penulis, i.jumlah, i.harga_satuan, i.subtotal
       FROM pesanan_item i JOIN buku b ON b.id = i.buku_id WHERE i.pesanan_id = $1 ORDER BY i.id`,
    [id]
  );
  const riwayat = await c.query('SELECT id, status, waktu FROM riwayat_status WHERE pesanan_id = $1 ORDER BY id', [id]);
  const ulasan = await c.query(
    'SELECT id, pesanan_id, rating, komentar, created_at FROM ulasan WHERE pesanan_id = $1',
    [id]
  );
  return { ...pesanan, items: items.rows, riwayat: riwayat.rows, ulasan: ulasan.rows[0] || null };
}

// Membatalkan pesanan: stok buku dikembalikan dan poin yang dipakai untuk promo dikembalikan.
async function batalkan(c, pesanan, olehAdmin) {
  await c.query("UPDATE pesanan SET status = 'Dibatalkan' WHERE id = $1", [pesanan.id]);
  await c.query("INSERT INTO riwayat_status (pesanan_id, status) VALUES ($1, 'Dibatalkan')", [pesanan.id]);
  await c.query(
    `UPDATE buku b SET stok = b.stok + i.jumlah
       FROM pesanan_item i WHERE i.pesanan_id = $1 AND i.buku_id = b.id`,
    [pesanan.id]
  );
  const dipakai = await c.query(
    'SELECT COALESCE(SUM(-jumlah),0)::int AS poin FROM poin_log WHERE pesanan_id = $1 AND jumlah < 0',
    [pesanan.id]
  );
  const kembali = dipakai.rows[0].poin;
  if (kembali > 0) {
    await ubahPoin(c, pesanan.user_id, pesanan.id, kembali, `Pengembalian poin pesanan #${pesanan.id} dibatalkan`);
  }
  if (olehAdmin) {
    await buatNotifikasi(c, pesanan.user_id, pesanan.id, 'Pesanan dibatalkan', `Pesanan #${pesanan.id} dibatalkan oleh toko.`);
  }
}

module.exports = { URUTAN, ambilLengkap, batalkan, HttpError };
