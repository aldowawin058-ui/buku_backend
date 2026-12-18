import React, { useCallback } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ErrorView, Loading, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { getNotifikasi, getPesananList, getPoin } from '../api/pesanan';
import { colors, spacing } from '../theme/colors';
import { ScreenProps } from '../navigation/types';

export default function DashboardScreen({ navigation }: ScreenProps<'Dashboard'>) {
  const { user, token } = useAuth();
  const loader = useCallback(async () => {
    const [poin, pesanan, notif] = await Promise.all([
      getPoin(token!),
      getPesananList(token!),
      getNotifikasi(token!),
    ]);
    const aktif = pesanan.pesanan.filter((p) => p.status !== 'Selesai' && p.status !== 'Dibatalkan').length;
    return { poin: poin.poin, aktif, total: pesanan.pesanan.length, notif: notif.belum_dibaca };
  }, [token]);
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  if (loading && !data) return <Loading pesan="Memuat dashboard..." />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  const stat = (label: string, nilai: number) => (
    <Card style={styles.stat}>
      <Text style={styles.statValue}>{nilai}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  );

  return (
    <Screen header={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <Text style={styles.hello}>Halo, {user?.nama}!</Text>
      <Text style={styles.sub}>Mau baca buku apa hari ini?</Text>
      <View style={styles.grid}>
        {stat('Poin Anda', data?.poin ?? 0)}
        {stat('Pesanan Aktif', data?.aktif ?? 0)}
        {stat('Total Pesanan', data?.total ?? 0)}
        {stat('Notifikasi Baru', data?.notif ?? 0)}
      </View>
      <Button title="Buat Pesanan" onPress={() => navigation.navigate('BuatPesanan')} />
      <Button title="Katalog Buku" variant="outline" onPress={() => navigation.navigate('Buku')} />
      <Button title="Riwayat Pesanan" variant="outline" onPress={() => navigation.navigate('Riwayat')} />
      <Button title="Poin dan Promo" variant="outline" onPress={() => navigation.navigate('PoinPromo')} />
      <Button title="Notifikasi" variant="outline" onPress={() => navigation.navigate('Notifikasi')} />
      <Button title="Profil" variant="outline" onPress={() => navigation.navigate('Profil')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hello: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { color: colors.muted, marginBottom: spacing.lg, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  stat: { flexGrow: 1, flexBasis: '45%', alignItems: 'center', marginBottom: 0 },
  statValue: { fontSize: 28, fontWeight: '800', color: colors.primary },
  statLabel: { color: colors.muted, fontSize: 13, marginTop: 2 },
});
