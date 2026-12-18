# BukuKu — Aplikasi Toko Buku Mobile

Proyek UAS Komputasi Bergerak. Terdiri dari dua folder:

| Folder | Isi |
|---|---|
| `bukuku/` | Aplikasi Android (React Native + Expo, TypeScript) |
| `bukuku-api/` | Backend REST API (Node.js + Express + JWT) untuk database PostgreSQL |

Akun admin bawaan (dibuat oleh `npm run seed`): **admin@bukuku.com / admin123**
(ubah lewat `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `.env` backend sebelum menjalankan seed).

---

## Langkah 1 — Database online gratis (Neon)

1. Buka https://neon.com lalu daftar (gratis, tanpa kartu kredit).
2. Buat *Project* baru (pilih region Singapore agar cepat dari Indonesia).
3. Di dashboard klik **Connect**, salin **connection string** berbentuk
   `postgresql://user:password@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`.

Tabel dibuat otomatis oleh backend saat pertama dijalankan; tidak perlu membuat tabel manual.

## Langkah 2 — Jalankan backend di laptop

```bash
cd bukuku-api
cp .env.example .env        # Windows: copy .env.example .env
# isi DATABASE_URL (dari Neon) dan JWT_SECRET (teks acak panjang) di file .env
npm install
npm run seed                # membuat akun admin, 8 buku contoh, 3 promo
npm start                   # http://localhost:3000
```

Cek di browser: http://localhost:3000/api/health harus menampilkan `{"status":"ok"...}`.

## Langkah 3 — Deploy backend gratis (Vercel)

1. Unggah folder `bukuku-api` ke repositori GitHub (jangan ikut mengunggah `.env`).
2. Di https://vercel.com pilih **Add New > Project**, impor repositori tadi.
3. Pada **Environment Variables** isi: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (`7d`).
4. Klik **Deploy**. Hasilnya URL seperti `https://bukuku-api.vercel.app`.
   Cek `https://.../api/health`.

(`npm run seed` cukup dijalankan sekali dari laptop karena `.env` laptop sudah menunjuk ke Neon.)

## Langkah 4 — Jalankan aplikasi (mode pengembangan)

```bash
cd bukuku
cp .env.example .env
# isi EXPO_PUBLIC_API_URL:
#   backend Vercel          -> https://bukuku-api.vercel.app
#   backend lokal, emulator -> http://10.0.2.2:3000
#   backend lokal, HP fisik -> http://IP-LAPTOP:3000 (satu Wi-Fi)
npm install
npx expo start
```

Pindai kode QR dengan aplikasi **Expo Go** di Android, atau tekan `a` untuk emulator.

## Langkah 5 — Build APK

```bash
npm install -g eas-cli
eas login                    # daftar gratis di https://expo.dev
eas init                     # menghubungkan proyek ini ke akun Expo Anda
# edit eas.json: ganti EXPO_PUBLIC_API_URL dengan URL Vercel Anda
eas build -p android --profile preview
```

Setelah selesai, EAS memberi tautan unduhan APK. Pasang di ponsel Android.
Aplikasi di APK **harus** memakai backend ber-HTTPS (Vercel), bukan `http://localhost`.

---

## Fitur

**Pelanggan:** daftar/masuk (sesi tersimpan di SecureStore), lihat katalog buku (judul, penulis,
kategori, harga, stok), buat pesanan (ambil di toko atau kirim ke alamat, total dan stok dicek server),
lacak status, riwayat, batalkan pesanan (saat Diterima, stok otomatis kembali), ulasan dan rating,
poin (1 poin per Rp10.000 pesanan selesai) yang bisa ditukar promo, notifikasi dalam aplikasi,
ubah profil, hapus akun.

**Admin:** ringkasan toko, kelola pesanan (ubah status, batalkan), kelola buku (tambah, ubah,
atur stok, nonaktifkan/hapus), lihat ulasan.

Alur status: Diterima → Diproses → Dikemas → Siap → Selesai (atau Dibatalkan).
"Siap" berarti buku siap dikirim atau siap diambil di toko, sesuai metode yang dipilih pelanggan.

## Kesesuaian dengan RPS (Pemrograman Mobile)

| Minggu | Materi | Di proyek ini |
|---|---|---|
| 2 | Struktur project, React Navigation, Stack | `src/navigation/RootNavigator.tsx`, 14 layar |
| 3 | Komponen, props, reusable component | `src/components/` (Button, Card, Input, Loading, ErrorView, StatusBadge, RatingStars, Logo, Screen) |
| 4 | useState, useEffect | semua layar, `src/hooks/useLoad.ts` |
| 5 | Fetch API, loading, error handling | `src/api/client.ts`, komponen `Loading` dan `ErrorView` |
| 6 | REST API, CRUD, request-response | `bukuku-api/src/routes/` (24 endpoint) |
| 7 | Context API | `src/context/AuthContext.tsx` |
| 10 | Login-Register, proteksi halaman | JWT + peran (pelanggan/admin) |
| 12 | Build production, environment variable | `eas.json`, `.env`, Vercel env |

## Daftar endpoint

`POST /api/auth/register|login`, `GET /api/auth/me`, `GET/POST /api/buku`, `PUT/DELETE /api/buku/:id`,
`GET/POST /api/pesanan`, `GET /api/pesanan/:id`, `PUT /api/pesanan/:id/batal`, `POST /api/pesanan/:id/ulasan`,
`GET /api/poin`, `GET /api/promo`, `GET /api/notifikasi`, `PUT /api/notifikasi/:id/baca`, `PUT /api/notifikasi/baca-semua`,
`PUT/DELETE /api/profil`, `GET /api/admin/pesanan`, `PUT /api/admin/pesanan/:id/status`, `GET /api/admin/ulasan`,
`GET /api/admin/ringkasan`, `GET /api/health`.

## Catatan

- Neon gratis "tidur" saat lama tidak dipakai dan Vercel gratis butuh beberapa detik saat pertama diakses;
  permintaan pertama bisa lambat (aplikasi memberi batas waktu 10 detik, tekan *Coba Lagi*).
- Ganti `JWT_SECRET` dan kata sandi admin sebelum dipakai sungguhan.
- 8 buku pada `npm run seed` hanya contoh; harga dan stok bisa diubah admin lewat menu *Kelola Buku*.
- Pembayaran dilakukan langsung saat buku diambil atau diterima (tanpa payment gateway); notifikasi hanya di dalam aplikasi.
