import { request } from './client';
import { Buku, Notifikasi, Pesanan, PoinLog, Promo, Ulasan, User } from '../types';

export const getBuku = (token: string) => request<{ buku: Buku[] }>('/api/buku', { token });
export const getPromo = (token: string) => request<{ promo: Promo[] }>('/api/promo', { token });
export const getPoin = (token: string) => request<{ poin: number; riwayat: PoinLog[] }>('/api/poin', { token });

export type PesananBaru = {
  items: { buku_id: number; jumlah: number }[];
  metode: 'kirim' | 'ambil';
  alamat_kirim?: string;
  catatan?: string;
  promo_id?: number | null;
};
export const buatPesanan = (token: string, body: PesananBaru) =>
  request<{ pesanan: Pesanan }>('/api/pesanan', { method: 'POST', token, body });
export const getPesananList = (token: string) => request<{ pesanan: Pesanan[] }>('/api/pesanan', { token });
export const getPesananDetail = (token: string, id: number) =>
  request<{ pesanan: Pesanan }>(`/api/pesanan/${id}`, { token });
export const batalkanPesanan = (token: string, id: number) =>
  request<{ pesanan: Pesanan }>(`/api/pesanan/${id}/batal`, { method: 'PUT', token });
export const kirimUlasan = (token: string, id: number, rating: number, komentar: string) =>
  request<{ ulasan: Ulasan }>(`/api/pesanan/${id}/ulasan`, { method: 'POST', token, body: { rating, komentar } });

export const getNotifikasi = (token: string) =>
  request<{ notifikasi: Notifikasi[]; belum_dibaca: number }>('/api/notifikasi', { token });
export const bacaNotifikasi = (token: string, id: number) =>
  request<{ ok: boolean }>(`/api/notifikasi/${id}/baca`, { method: 'PUT', token });
export const bacaSemuaNotifikasi = (token: string) =>
  request<{ ok: boolean }>('/api/notifikasi/baca-semua', { method: 'PUT', token });

export const updateProfil = (token: string, body: { nama: string; alamat: string; no_hp: string }) =>
  request<{ user: User }>('/api/profil', { method: 'PUT', token, body });
export const hapusAkun = (token: string) => request<{ ok: boolean }>('/api/profil', { method: 'DELETE', token });
