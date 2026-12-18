async function buatNotifikasi(c, userId, pesananId, judul, pesan) {
  await c.query('INSERT INTO notifikasi (user_id, pesanan_id, judul, pesan) VALUES ($1,$2,$3,$4)', [
    userId,
    pesananId,
    judul,
    pesan,
  ]);
}
module.exports = { buatNotifikasi };
