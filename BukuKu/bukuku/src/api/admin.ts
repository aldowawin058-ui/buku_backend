import { request } from './client';
import { Buku, Pesanan, Ringkasan, Status, Ulasan } from '../types';

export const getRingkasan = (token: string) => request<{ ringkasan: Ringkasan }>('/api/admin/ringkasan', { token });
export const getAdminPesanan = (token: string, status?: string) =>
  request<{ pesanan: Pesanan[] }>(`/api/admin/pesanan${status ? `?status=${encodeURIComponent(status)}` : ''}`, { token });
export const ubahStatus = (token: string, id: number, status: Status) =>
  request<{ pesanan: Pesanan }>(`/api/admin/pesanan/${id}/status`, { method: 'PUT', token, body: { status } });
export const getAdminUlasan = (token: string) =>
  request<{ ulasan: Ulasan[]; rata_rating: number | null }>('/api/admin/ulasan', { token });

export const getBukuAdmin = (token: string) =>
  request<{ buku: Buku[] }>('/api/buku?semua=1', { token });
type BukuBody = {
  judul: string;
  penulis: string;
  kategori: string;
  deskripsi: string;
  harga: number;
  stok: number;
  aktif?: boolean;
};
export const tambahBuku = (token: string, body: BukuBody) =>
  request<{ buku: Buku }>('/api/buku', { method: 'POST', token, body });
export const ubahBuku = (token: string, id: number, body: BukuBody) =>
  request<{ buku: Buku }>(`/api/buku/${id}`, { method: 'PUT', token, body });
export const hapusBuku = (token: string, id: number) =>
  request<{ message: string }>(`/api/buku/${id}`, { method: 'DELETE', token });
