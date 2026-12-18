import React, { useCallback } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card, ErrorView, Loading, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { getPoin, getPromo } from '../api/pesanan';
import { colors, spacing } from '../theme/colors';
import { rupiah, tanggal } from '../types';
import { ScreenProps } from '../navigation/types';

export default function PoinPromoScreen(_: ScreenProps<'PoinPromo'>) {
  const { token } = useAuth();
  const loader = useCallback(async () => {
    const [poin, promo] = await Promise.all([getPoin(token!), getPromo(token!)]);
    return { poin: poin.poin, riwayat: poin.riwayat, promo: promo.promo };
  }, [token]);
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <Card style={styles.saldo}>
        <Text style={styles.saldoLabel}>Poin Anda</Text>
        <Text style={styles.saldoValue}>{data?.poin ?? 0}</Text>
        <Text style={styles.saldoLabel}>Dapatkan 1 poin untuk setiap Rp10.000 pesanan yang selesai.</Text>
      </Card>

      <Text style={styles.section}>Promo Tersedia</Text>
      {(data?.promo ?? []).map((p) => (
        <Card key={p.id}>
          <Text style={styles.nama}>{p.nama}</Text>
          <Text style={styles.muted}>
            Tukar {p.poin_dibutuhkan} poin untuk potongan {rupiah(p.potongan)}.{' '}
            {(data?.poin ?? 0) >= p.poin_dibutuhkan ? 'Poin Anda cukup.' : 'Poin belum cukup.'}
          </Text>
        </Card>
      ))}
      <Text style={styles.muted}>Pilih promo saat membuat pesanan.</Text>

      <Text style={styles.section}>Riwayat Poin</Text>
      {(data?.riwayat ?? []).length === 0 ? <Text style={styles.muted}>Belum ada riwayat poin.</Text> : null}
      {(data?.riwayat ?? []).map((r) => (
        <View key={r.id} style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.nama}>{r.keterangan}</Text>
            <Text style={styles.muted}>{tanggal(r.created_at)}</Text>
          </View>
          <Text style={[styles.jumlah, { color: r.jumlah >= 0 ? colors.success : colors.danger }]}>
            {r.jumlah >= 0 ? '+' : ''}
            {r.jumlah}
          </Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  saldo: { alignItems: 'center', backgroundColor: colors.primary, borderColor: colors.primary },
  saldoLabel: { color: colors.primaryOnDark, textAlign: 'center' },
  saldoValue: { color: '#fff', fontSize: 44, fontWeight: '800' },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  nama: { fontSize: 15, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  jumlah: { fontSize: 18, fontWeight: '800' },
});
