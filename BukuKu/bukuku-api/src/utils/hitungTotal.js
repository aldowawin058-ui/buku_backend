// Menghitung subtotal, diskon, dan total pesanan. Selalu dihitung di server.
function hitungTotal(items, promo) {
  const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
  const diskon = promo ? Math.min(promo.potongan, subtotal) : 0;
  return { subtotal, diskon, total: subtotal - diskon };
}
module.exports = { hitungTotal };
