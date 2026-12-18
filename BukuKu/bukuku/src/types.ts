export type Role = 'pelanggan' | 'admin';
export type Status = 'Diterima' | 'Diproses' | 'Dikemas' | 'Siap' | 'Selesai' | 'Dibatalkan';
export const ALUR_STATUS: Status[] = ['Diterima', 'Diproses', 'Dikemas', 'Siap', 'Selesai'];

export type User = {
  id: number;
  nama: string;
  email: string;
  role: Role;
  alamat: string | null;
  no_hp: string | null;
  poin: number;
};
export type Buku = {
  id: number;
  judul: string;
  penulis: string;
  kategori: string;
  deskripsi: string | null;
  harga: number;
  stok: number;
  aktif: boolean;
};
export type Promo = { id: number; nama: string; poin_dibutuhkan: number; potongan: number };
export type PesananItem = {
  id: number;
  buku_id: number;
  judul: string;
  penulis: string;
  jumlah: number;
  harga_satuan: number;
  subtotal: number;
};
export type RiwayatStatus = { id: number; status: Status; waktu: string };
export type Ulasan = {
  id: number;
  pesanan_id: number;
  rating: number;
  komentar: string | null;
  created_at: string;
  nama_pelanggan?: string;
};
export type Pesanan = {
  id: number;
  user_id: number;
  nama_pelanggan?: string;
  no_hp?: string | null;
  metode: 'kirim' | 'ambil';
  alamat_kirim: string | null;
  catatan: string | null;
  diskon: number;
  total: number;
  status: Status;
  created_at: string;
  items?: PesananItem[];
  riwayat?: RiwayatStatus[];
  ulasan?: Ulasan | null;
};
export type Notifikasi = {
  id: number;
  pesanan_id: number | null;
  judul: string;
  pesan: string;
  dibaca: boolean;
  created_at: string;
};
export type PoinLog = { id: number; jumlah: number; keterangan: string; created_at: string };
export type Ringkasan = {
  per_status: Record<string, number>;
  pendapatan: number;
  total_pelanggan: number;
  rata_rating: number | null;
  jumlah_ulasan: number;
};
export const rupiah = (n: number) => 'Rp' + Math.round(n).toLocaleString('id-ID');
export const tanggal = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
