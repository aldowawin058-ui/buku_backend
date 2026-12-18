import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, ErrorView, Input, Loading, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { buatPesanan, getBuku, getPoin, getPromo } from '../api/pesanan';
import { colors, radius, spacing } from '../theme/colors';
import { rupiah } from '../types';
import { ScreenProps } from '../navigation/types';

export default function BuatPesananScreen({ navigation }: ScreenProps<'BuatPesanan'>) {
  const { token, user } = useAuth();
  const loader = useCallback(async () => {
    const [b, p, poin] = await Promise.all([getBuku(token!), getPromo(token!), getPoin(token!)]);
    return { buku: b.buku, promo: p.promo, poin: poin.poin };
  }, [token]);
  const { data, loading, error, muat } = useLoad(loader);

  const [jumlah, setJumlah] = useState<Record<number, string>>({});
  const [metode, setMetode] = useState<'kirim' | 'ambil'>('ambil');
  const [alamat, setAlamat] = useState(user?.alamat ?? '');
  const [catatan, setCatatan] = useState('');
  const [promoId, setPromoId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [pesanError, setPesanError] = useState('');

  // Jumlah buku selalu bilangan bulat (eksemplar).
  const angka = (s: string) => {
    const n = parseInt((s ?? '').replace(/\D/g, ''), 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const ringkas = useMemo(() => {
    const buku = data?.buku ?? [];
    const items = buku
      .map((b) => ({ buku_id: b.id, jumlah: angka(jumlah[b.id] ?? ''), harga: b.harga, judul: b.judul, stok: b.stok }))
      .filter((i) => i.jumlah > 0);
    const subtotal = items.reduce((s, i) => s + i.harga * i.jumlah, 0);
    const promo = data?.promo.find((p) => p.id === promoId);
    const diskon = promo ? Math.min(promo.potongan, subtotal) : 0;
    return { items, subtotal, diskon, total: subtotal - diskon };
  }, [data, jumlah, promoId]);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  const kirim = async () => {
    if (ringkas.items.length === 0) {
      setPesanError('Isi jumlah minimal pada satu buku.');
      return;
    }
    const lebih = ringkas.items.find((i) => i.jumlah > i.stok);
    if (lebih) {
      setPesanError(`Stok "${lebih.judul}" hanya tersisa ${lebih.stok}.`);
      return;
    }
    if (metode === 'kirim' && !alamat.trim()) {
      setPesanError('Alamat pengiriman wajib diisi.');
      return;
    }
    setSaving(true);
    setPesanError('');
    try {
      const res = await buatPesanan(token!, {
        items: ringkas.items.map((i) => ({ buku_id: i.buku_id, jumlah: i.jumlah })),
        metode,
        alamat_kirim: metode === 'kirim' ? alamat.trim() : undefined,
        catatan: catatan.trim() || undefined,
        promo_id: promoId,
      });
      navigation.replace('DetailPesanan', { id: res.pesanan.id });
    } catch (e: any) {
      setPesanError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.section}>1. Pilih buku</Text>
      {(data?.buku ?? []).map((b) => (
        <Card key={b.id} style={b.stok === 0 ? { ...styles.bukuCard, opacity: 0.5 } : styles.bukuCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.nama}>{b.judul}</Text>
            <Text style={styles.muted}>{b.penulis}</Text>
            <Text style={styles.muted}>
              {rupiah(b.harga)} | {b.stok > 0 ? `stok ${b.stok}` : 'stok habis'}
            </Text>
          </View>
          <TextInput
            style={styles.qty}
            editable={b.stok > 0}
            value={jumlah[b.id] ?? ''}
            onChangeText={(t) => setJumlah((prev) => ({ ...prev, [b.id]: t }))}
            keyboardType="number-pad"
            placeholder="qty"
            placeholderTextColor={colors.muted}
          />
        </Card>
      ))}

      <Text style={styles.section}>2. Pengambilan</Text>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button title="Ambil di Toko" variant={metode === 'ambil' ? 'primary' : 'outline'} onPress={() => setMetode('ambil')} />
        </View>
        <View style={styles.flex}>
          <Button title="Kirim ke Alamat" variant={metode === 'kirim' ? 'primary' : 'outline'} onPress={() => setMetode('kirim')} />
        </View>
      </View>
      {metode === 'kirim' ? (
        <View style={{ marginTop: spacing.md }}>
          <Input label="Alamat Pengiriman" value={alamat} onChangeText={setAlamat} multiline placeholder="Alamat lengkap" />
        </View>
      ) : null}
      <Input label="Catatan (opsional)" value={catatan} onChangeText={setCatatan} placeholder="Contoh: tolong dibungkus kado" />

      <Text style={styles.section}>3. Promo (poin Anda: {data?.poin ?? 0})</Text>
      {(data?.promo ?? []).length === 0 ? <Text style={styles.muted}>Belum ada promo.</Text> : null}
      {(data?.promo ?? []).map((p) => {
        const cukup = (data?.poin ?? 0) >= p.poin_dibutuhkan;
        const dipilih = promoId === p.id;
        return (
          <Pressable
            key={p.id}
            disabled={!cukup}
            onPress={() => setPromoId(dipilih ? null : p.id)}
            style={[styles.promo, dipilih && styles.promoOn, !cukup && { opacity: 0.45 }]}
          >
            <Text style={styles.nama}>{p.nama}</Text>
            <Text style={styles.muted}>
              {p.poin_dibutuhkan} poin, potongan {rupiah(p.potongan)}
            </Text>
          </Pressable>
        );
      })}

      <Card style={{ marginTop: spacing.lg }}>
        <Text style={styles.muted}>Subtotal: {rupiah(ringkas.subtotal)}</Text>
        <Text style={styles.muted}>Diskon: -{rupiah(ringkas.diskon)}</Text>
        <Text style={styles.total}>Total: {rupiah(ringkas.total)}</Text>
        <Text style={styles.muted}>Pembayaran dilakukan langsung saat buku diambil atau diterima.</Text>
      </Card>
      {pesanError ? <Text style={styles.error}>{pesanError}</Text> : null}
      <Button title="Kirim Pesanan" onPress={kirim} loading={saving} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  bukuCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  nama: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted, fontSize: 14 },
  qty: {
    width: 72,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    textAlign: 'center',
    fontSize: 16,
    color: colors.text,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  promo: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.card,
  },
  promoOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  total: { fontSize: 20, fontWeight: '800', color: colors.primary, marginVertical: spacing.xs },
  error: { color: colors.danger, marginTop: spacing.sm },
});
