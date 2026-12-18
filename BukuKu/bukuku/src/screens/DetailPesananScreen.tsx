import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ErrorView, Input, Loading, RatingStars, Screen, StatusBadge } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { batalkanPesanan, getPesananDetail, kirimUlasan } from '../api/pesanan';
import { colors, spacing } from '../theme/colors';
import { rupiah, tanggal } from '../types';
import { ScreenProps } from '../navigation/types';

export default function DetailPesananScreen({ route }: ScreenProps<'DetailPesanan'>) {
  const { id } = route.params;
  const { token } = useAuth();
  const loader = useCallback(() => getPesananDetail(token!, id).then((r) => r.pesanan), [token, id]);
  const { data: p, loading, error, muat, refreshing, refresh } = useLoad(loader);

  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState('');
  const [busy, setBusy] = useState(false);
  const [aksiError, setAksiError] = useState('');

  if (loading && !p) return <Loading />;
  if (error && !p) return <ErrorView pesan={error} onRetry={() => muat()} />;
  if (!p) return null;

  const batal = () => {
    Alert.alert('Batalkan pesanan?', 'Pesanan hanya bisa dibatalkan saat masih berstatus Diterima.', [
      { text: 'Tidak', style: 'cancel' },
      {
        text: 'Ya, batalkan',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          setAksiError('');
          try {
            await batalkanPesanan(token!, id);
            await muat();
          } catch (e: any) {
            setAksiError(e.message);
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  };

  const ulas = async () => {
    setBusy(true);
    setAksiError('');
    try {
      await kirimUlasan(token!, id, rating, komentar.trim());
      await muat();
    } catch (e: any) {
      setAksiError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <Card>
        <View style={styles.row}>
          <Text style={styles.title}>Pesanan #{p.id}</Text>
          <StatusBadge status={p.status} />
        </View>
        <Text style={styles.muted}>{tanggal(p.created_at)}</Text>
        <Text style={styles.muted}>
          {p.metode === 'kirim' ? `Dikirim ke: ${p.alamat_kirim ?? '-'}` : 'Ambil di toko'}
        </Text>
        {p.catatan ? <Text style={styles.muted}>Catatan: {p.catatan}</Text> : null}
      </Card>

      <Text style={styles.section}>Rincian</Text>
      <Card>
        {(p.items ?? []).map((i) => (
          <View key={i.id} style={styles.row}>
            <Text style={styles.flex}>
              {i.judul} ({i.jumlah} x {rupiah(i.harga_satuan)})
            </Text>
            <Text style={styles.bold}>{rupiah(i.subtotal)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.muted}>Diskon</Text>
          <Text style={styles.muted}>-{rupiah(p.diskon)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.bold}>Total</Text>
          <Text style={styles.total}>{rupiah(p.total)}</Text>
        </View>
      </Card>

      <Text style={styles.section}>Status Pesanan</Text>
      <Card>
        {(p.riwayat ?? []).map((r) => (
          <View key={r.id} style={styles.row}>
            <Text style={styles.bold}>{r.status}</Text>
            <Text style={styles.muted}>{tanggal(r.waktu)}</Text>
          </View>
        ))}
      </Card>

      {aksiError ? <Text style={styles.error}>{aksiError}</Text> : null}

      {p.status === 'Diterima' ? <Button title="Batalkan Pesanan" variant="danger" onPress={batal} loading={busy} /> : null}

      {p.status === 'Selesai' && p.ulasan ? (
        <>
          <Text style={styles.section}>Ulasan Anda</Text>
          <Card>
            <RatingStars value={p.ulasan.rating} size={24} />
            <Text style={[styles.muted, { marginTop: spacing.xs }]}>{p.ulasan.komentar || 'Tanpa komentar.'}</Text>
          </Card>
        </>
      ) : null}

      {p.status === 'Selesai' && !p.ulasan ? (
        <>
          <Text style={styles.section}>Beri Ulasan</Text>
          <RatingStars value={rating} onChange={setRating} />
          <View style={{ height: spacing.md }} />
          <Input label="Komentar (opsional)" value={komentar} onChangeText={setKomentar} multiline placeholder="Ceritakan pengalaman Anda" />
          <Button title="Kirim Ulasan" onPress={ulas} loading={busy} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  flex: { flex: 1, color: colors.text, paddingRight: spacing.sm },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.sm, marginBottom: spacing.sm },
  muted: { color: colors.muted, marginTop: 2 },
  bold: { fontWeight: '700', color: colors.text },
  total: { fontSize: 18, fontWeight: '800', color: colors.primary },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
