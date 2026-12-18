import React, { useCallback } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ErrorView, Loading, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { getRingkasan } from '../api/admin';
import { colors, spacing } from '../theme/colors';
import { ALUR_STATUS, rupiah } from '../types';
import { ScreenProps } from '../navigation/types';

export default function AdminDashboardScreen({ navigation }: ScreenProps<'AdminDashboard'>) {
  const { user, token } = useAuth();
  const loader = useCallback(() => getRingkasan(token!).then((r) => r.ringkasan), [token]);
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  if (loading && !data) return <Loading pesan="Memuat ringkasan..." />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  return (
    <Screen header={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <Text style={styles.hello}>Halo, {user?.nama}</Text>
      <Text style={styles.sub}>Ringkasan toko buku</Text>

      <Card style={styles.income}>
        <Text style={styles.incomeLabel}>Pendapatan (pesanan selesai)</Text>
        <Text style={styles.incomeValue}>{rupiah(data?.pendapatan ?? 0)}</Text>
      </Card>

      <View style={styles.grid}>
        {[...ALUR_STATUS, 'Dibatalkan'].map((s) => (
          <Card key={s} style={styles.stat}>
            <Text style={styles.statValue}>{data?.per_status[s] ?? 0}</Text>
            <Text style={styles.statLabel}>{s}</Text>
          </Card>
        ))}
        <Card style={styles.stat}>
          <Text style={styles.statValue}>{data?.total_pelanggan ?? 0}</Text>
          <Text style={styles.statLabel}>Pelanggan</Text>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.statValue}>{data?.rata_rating ? data.rata_rating.toFixed(1) : '-'}</Text>
          <Text style={styles.statLabel}>Rata-rata rating</Text>
        </Card>
      </View>

      <Button title="Kelola Pesanan" onPress={() => navigation.navigate('AdminPesanan')} />
      <Button title="Kelola Buku" variant="outline" onPress={() => navigation.navigate('AdminBuku')} />
      <Button title="Ulasan Pelanggan" variant="outline" onPress={() => navigation.navigate('AdminUlasan')} />
      <Button title="Profil" variant="outline" onPress={() => navigation.navigate('Profil')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hello: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { color: colors.muted, marginBottom: spacing.lg, marginTop: 2 },
  income: { backgroundColor: colors.primary, borderColor: colors.primary },
  incomeLabel: { color: colors.primaryOnDark },
  incomeValue: { color: '#fff', fontSize: 30, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  stat: { flexGrow: 1, flexBasis: '30%', alignItems: 'center', marginBottom: 0, padding: spacing.md },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.primary },
  statLabel: { color: colors.muted, fontSize: 12, marginTop: 2, textAlign: 'center' },
});
