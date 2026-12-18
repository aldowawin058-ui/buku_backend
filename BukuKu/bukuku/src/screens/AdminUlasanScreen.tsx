import React, { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card, ErrorView, Loading, RatingStars, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { getAdminUlasan } from '../api/admin';
import { colors, spacing } from '../theme/colors';
import { tanggal } from '../types';
import { ScreenProps } from '../navigation/types';

export default function AdminUlasanScreen(_: ScreenProps<'AdminUlasan'>) {
  const { token } = useAuth();
  const loader = useCallback(() => getAdminUlasan(token!), [token]);
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  return (
    <Screen scroll={false}>
      <Card style={styles.avg}>
        <Text style={styles.avgLabel}>Rata-rata rating</Text>
        <Text style={styles.avgValue}>{data?.rata_rating ? data.rata_rating.toFixed(1) : '-'}</Text>
      </Card>
      <FlatList
        data={data?.ulasan ?? []}
        keyExtractor={(u) => String(u.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<Text style={styles.empty}>Belum ada ulasan.</Text>}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <Text style={styles.nama}>{item.nama_pelanggan}</Text>
              <RatingStars value={item.rating} size={18} />
            </View>
            <Text style={styles.komentar}>{item.komentar || 'Tanpa komentar.'}</Text>
            <Text style={styles.waktu}>
              Pesanan #{item.pesanan_id} | {tanggal(item.created_at)}
            </Text>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  avg: { alignItems: 'center' },
  avgLabel: { color: colors.muted },
  avgValue: { fontSize: 36, fontWeight: '800', color: colors.primary },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nama: { fontWeight: '700', color: colors.text, flex: 1 },
  komentar: { color: colors.text, marginTop: spacing.xs },
  waktu: { color: colors.muted, fontSize: 12, marginTop: spacing.xs },
  empty: { textAlign: 'center', color: colors.muted, marginTop: spacing.xl },
});
