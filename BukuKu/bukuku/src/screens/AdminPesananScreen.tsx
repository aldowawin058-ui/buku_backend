import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ErrorView, Loading, Screen, StatusBadge } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { getAdminPesanan, ubahStatus } from '../api/admin';
import { colors, radius, spacing } from '../theme/colors';
import { ALUR_STATUS, Pesanan, Status, rupiah, tanggal } from '../types';
import { ScreenProps } from '../navigation/types';

const FILTER = ['Semua', ...ALUR_STATUS, 'Dibatalkan'];

export default function AdminPesananScreen(_: ScreenProps<'AdminPesanan'>) {
  const { token } = useAuth();
  const [filter, setFilter] = useState('Semua');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [aksiError, setAksiError] = useState('');

  const loader = useCallback(
    () => getAdminPesanan(token!, filter === 'Semua' ? undefined : filter).then((r) => r.pesanan),
    [token, filter]
  );
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  const ganti = async (p: Pesanan, status: Status) => {
    setBusyId(p.id);
    setAksiError('');
    try {
      await ubahStatus(token!, p.id, status);
      await muat();
    } catch (e: any) {
      setAksiError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const konfirmBatal = (p: Pesanan) =>
    Alert.alert('Batalkan pesanan?', `Pesanan #${p.id} akan dibatalkan.`, [
      { text: 'Tidak', style: 'cancel' },
      { text: 'Ya', style: 'destructive', onPress: () => ganti(p, 'Dibatalkan') },
    ]);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  return (
    <Screen scroll={false}>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {FILTER.map((f) => (
            <Pressable key={f} onPress={() => setFilter(f)} style={[styles.chip, filter === f && styles.chipOn]}>
              <Text style={[styles.chipText, filter === f && { color: '#fff' }]}>{f}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      {aksiError ? <Text style={styles.error}>{aksiError}</Text> : null}
      <FlatList
        data={data ?? []}
        keyExtractor={(p) => String(p.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<Text style={styles.empty}>Tidak ada pesanan.</Text>}
        renderItem={({ item: p }) => {
          const idx = ALUR_STATUS.indexOf(p.status);
          const berikut = idx >= 0 && idx < ALUR_STATUS.length - 1 ? ALUR_STATUS[idx + 1] : null;
          const bisaBatal = p.status !== 'Selesai' && p.status !== 'Dibatalkan';
          return (
            <Card>
              <View style={styles.row}>
                <Text style={styles.id}>#{p.id} {p.nama_pelanggan}</Text>
                <StatusBadge status={p.status} />
              </View>
              <Text style={styles.muted}>{tanggal(p.created_at)}{p.no_hp ? `  |  ${p.no_hp}` : ''}</Text>
              <Text style={styles.muted}>
                {p.metode === 'kirim' ? `Dikirim ke: ${p.alamat_kirim ?? '-'}` : 'Ambil di toko'}
              </Text>
              {(p.items ?? []).map((i) => (
                <Text key={i.id} style={styles.item}>
                  - {i.judul}: {i.jumlah} eks.
                </Text>
              ))}
              {p.catatan ? <Text style={styles.muted}>Catatan: {p.catatan}</Text> : null}
              <Text style={styles.total}>{rupiah(p.total)}</Text>
              {berikut ? (
                <Button title={`Ubah ke ${berikut}`} onPress={() => ganti(p, berikut)} loading={busyId === p.id} />
              ) : null}
              {bisaBatal ? <Button title="Batalkan" variant="danger" onPress={() => konfirmBatal(p)} disabled={busyId === p.id} /> : null}
            </Card>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterRow: { flexGrow: 0, marginBottom: spacing.md },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginRight: spacing.sm,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 16, fontWeight: '700', color: colors.text, flex: 1, paddingRight: spacing.sm },
  muted: { color: colors.muted, marginTop: 2 },
  item: { color: colors.text, marginTop: 2 },
  total: { fontSize: 16, fontWeight: '800', color: colors.primary, marginTop: spacing.sm },
  empty: { textAlign: 'center', color: colors.muted, marginTop: spacing.xl },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
