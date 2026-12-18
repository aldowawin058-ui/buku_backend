import React, { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ErrorView, Loading, Screen, StatusBadge } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { getPesananList } from '../api/pesanan';
import { colors, spacing } from '../theme/colors';
import { rupiah, tanggal } from '../types';
import { ScreenProps } from '../navigation/types';

export default function RiwayatScreen({ navigation }: ScreenProps<'Riwayat'>) {
  const { token } = useAuth();
  const loader = useCallback(() => getPesananList(token!).then((r) => r.pesanan), [token]);
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  return (
    <Screen scroll={false}>
      <FlatList
        data={data ?? []}
        keyExtractor={(p) => String(p.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
            <Text style={styles.empty}>Belum ada pesanan.</Text>
            <Button title="Buat Pesanan Pertama" onPress={() => navigation.navigate('BuatPesanan')} />
          </View>
        }
        renderItem={({ item }) => (
          <Card onPress={() => navigation.navigate('DetailPesanan', { id: item.id })}>
            <View style={styles.row}>
              <Text style={styles.id}>Pesanan #{item.id}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.muted}>{tanggal(item.created_at)}</Text>
            <Text style={styles.total}>{rupiah(item.total)}</Text>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 16, fontWeight: '700', color: colors.text },
  muted: { color: colors.muted, marginTop: 2 },
  total: { fontSize: 16, fontWeight: '800', color: colors.primary, marginTop: spacing.xs },
  empty: { color: colors.muted, marginBottom: spacing.sm },
});
