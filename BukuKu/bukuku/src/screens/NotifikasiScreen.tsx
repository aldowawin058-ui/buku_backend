import React, { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ErrorView, Loading, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { bacaNotifikasi, bacaSemuaNotifikasi, getNotifikasi } from '../api/pesanan';
import { colors, spacing } from '../theme/colors';
import { tanggal } from '../types';
import { ScreenProps } from '../navigation/types';

export default function NotifikasiScreen({ navigation }: ScreenProps<'Notifikasi'>) {
  const { token } = useAuth();
  const loader = useCallback(() => getNotifikasi(token!), [token]);
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  const buka = async (id: number, pesananId: number | null) => {
    try {
      await bacaNotifikasi(token!, id);
    } catch {
      // abaikan; daftar dimuat ulang saat layar difokuskan
    }
    if (pesananId) navigation.navigate('DetailPesanan', { id: pesananId });
    else muat();
  };

  const semua = async () => {
    try {
      await bacaSemuaNotifikasi(token!);
    } finally {
      muat();
    }
  };

  return (
    <Screen scroll={false}>
      <FlatList
        data={data?.notifikasi ?? []}
        keyExtractor={(n) => String(n.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListHeaderComponent={
          (data?.belum_dibaca ?? 0) > 0 ? <Button title="Tandai Semua Dibaca" variant="outline" onPress={semua} /> : undefined
        }
        ListEmptyComponent={<Text style={styles.empty}>Belum ada notifikasi.</Text>}
        renderItem={({ item }) => (
          <Card onPress={() => buka(item.id, item.pesanan_id)} style={!item.dibaca ? styles.unread : undefined}>
            <View style={styles.row}>
              <Text style={styles.judul}>{item.judul}</Text>
              {!item.dibaca ? <View style={styles.dot} /> : null}
            </View>
            <Text style={styles.pesan}>{item.pesan}</Text>
            <Text style={styles.waktu}>{tanggal(item.created_at)}</Text>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  judul: { fontSize: 15, fontWeight: '700', color: colors.text, flex: 1 },
  pesan: { color: colors.text, marginTop: 2 },
  waktu: { color: colors.muted, fontSize: 12, marginTop: spacing.xs },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  unread: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  empty: { textAlign: 'center', color: colors.muted, marginTop: spacing.xl },
});
