require('dotenv').config();
const bcrypt = require('bcryptjs');
const { query, pool, initDb } = require('./db');

// [judul, penulis, kategori, deskripsi, harga, stok]
const BUKU = [
  ['Laskar Pelangi', 'Andrea Hirata', 'Novel', 'Kisah sepuluh anak Belitung yang berjuang bersekolah di sekolah yang nyaris roboh.', 89000, 25],
  ['Bumi Manusia', 'Pramoedya Ananta Toer', 'Novel', 'Roman sejarah tentang Minke di masa kolonial Hindia Belanda, buku pertama Tetralogi Buru.', 110000, 20],
  ['Laut Bercerita', 'Leila S. Chudori', 'Novel', 'Novel tentang aktivis yang hilang pada masa akhir Orde Baru dan keluarga yang menunggunya.', 100000, 18],
  ['Filosofi Teras', 'Henry Manampiring', 'Pengembangan Diri', 'Pengantar filsafat Stoa untuk mengelola emosi dan menjalani hidup sehari-hari.', 98000, 30],
  ['Atomic Habits', 'James Clear', 'Pengembangan Diri', 'Cara membangun kebiasaan baik dan meninggalkan kebiasaan buruk lewat perubahan kecil.', 99000, 30],
  ['Sapiens', 'Yuval Noah Harari', 'Sejarah', 'Sejarah singkat umat manusia, dari zaman batu hingga era modern.', 135000, 15],
  ['Rich Dad Poor Dad', 'Robert T. Kiyosaki', 'Keuangan', 'Pelajaran tentang uang, aset, dan pola pikir finansial dari dua figur ayah.', 95000, 22],
  ['Clean Code', 'Robert C. Martin', 'Teknologi', 'Panduan menulis kode yang rapi, mudah dibaca, dan mudah dirawat.', 425000, 10],
];
const PROMO = [
  ['Diskon Rp5.000', 10, 5000],
  ['Diskon Rp10.000', 18, 10000],
  ['Diskon Rp25.000', 40, 25000],
];

async function seed() {
  await initDb();
  const email = (process.env.ADMIN_EMAIL || 'admin@bukuku.com').toLowerCase();
  const sandi = process.env.ADMIN_PASSWORD || 'admin123';
  const nama = process.env.ADMIN_NAMA || 'Admin BukuKu';
  const admin = await query(
    `INSERT INTO users (nama, email, password_hash, role) VALUES ($1,$2,$3,'admin')
     ON CONFLICT (email) DO UPDATE SET role = 'admin' RETURNING id`,
    [nama, email, bcrypt.hashSync(sandi, 10)]
  );
  console.log(`Akun admin siap: ${email} (id ${admin.rows[0].id})`);

  const b = await query('SELECT COUNT(*)::int AS n FROM buku');
  if (b.rows[0].n === 0) {
    for (const [j, p, k, d, h, s] of BUKU) {
      await query('INSERT INTO buku (judul, penulis, kategori, deskripsi, harga, stok) VALUES ($1,$2,$3,$4,$5,$6)', [j, p, k, d, h, s]);
    }
    console.log(`${BUKU.length} buku ditambahkan.`);
  } else console.log('Buku sudah ada, dilewati.');

  const p = await query('SELECT COUNT(*)::int AS n FROM promo');
  if (p.rows[0].n === 0) {
    for (const [n, pt, pc] of PROMO) {
      await query('INSERT INTO promo (nama, poin_dibutuhkan, potongan) VALUES ($1,$2,$3)', [n, pt, pc]);
    }
    console.log(`${PROMO.length} promo ditambahkan.`);
  } else console.log('Promo sudah ada, dilewati.');
}

module.exports = { seed };

if (require.main === module) {
  seed()
    .then(() => pool.end())
    .catch((e) => {
      console.error('Seed gagal:', e.message);
      process.exit(1);
    });
}
