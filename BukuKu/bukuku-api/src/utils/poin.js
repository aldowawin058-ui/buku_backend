const POIN_PER = 10000; // 1 poin untuk setiap Rp10.000

const poinDariTotal = (total) => Math.floor(total / POIN_PER);

async function ubahPoin(c, userId, pesananId, jumlah, keterangan) {
  if (!jumlah) return;
  await c.query('UPDATE users SET poin = poin + $1 WHERE id = $2', [jumlah, userId]);
  await c.query('INSERT INTO poin_log (user_id, pesanan_id, jumlah, keterangan) VALUES ($1,$2,$3,$4)', [
    userId,
    pesananId,
    jumlah,
    keterangan,
  ]);
}
module.exports = { poinDariTotal, ubahPoin };
