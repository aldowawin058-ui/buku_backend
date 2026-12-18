import React, { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ErrorView, Loading, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { getBuku } from '../api/pesanan';
import { colors, spacing } from '../theme/colors';
import { rupiah } from '../types';
import { ScreenProps } from '../navigation/types';

export default function BukuScreen({ navigation }: ScreenProps<'Buku'>) {
  const { token } = useAuth();
  const loader = useCallback(() => getBuku(token!).then((r) => r.buku), [token]);
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  return (
    <Screen scroll={false}>
      <FlatList
        data={data ?? []}
        keyExtractor={(b) => String(b.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<Text style={styles.empty}>Belum ada buku.</Text>}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <Text style={styles.judul}>{item.judul}</Text>
              <Text style={styles.harga}>{rupiah(item.harga)}</Text>
            </View>
            <Text style={styles.penulis}>{item.penulis}</Text>
            <View style={styles.row}>
              <Text style={styles.kategori}>{item.kategori}</Text>
              <Text style={[styles.stok, item.stok === 0 && { color: colors.danger }]}>
                {item.stok > 0 ? `Stok: ${item.stok}` : 'Stok habis'}
              </Text>
            </View>
            {item.deskripsi ? <Text style={styles.desk}>{item.deskripsi}</Text> : null}
          </Card>
        )}
        ListFooterComponent={<Button title="Buat Pesanan" onPress={() => navigation.navigate('BuatPesanan')} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  judul: { fontSize: 17, fontWeight: '700', color: colors.text, flex: 1, paddingRight: spacing.sm },
  harga: { fontSize: 16, fontWeight: '700', color: colors.primary },
  penulis: { color: colors.muted, marginTop: 2, marginBottom: spacing.xs },
  kategori: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  stok: { color: colors.muted, fontSize: 13 },
  desk: { color: colors.text, marginTop: spacing.sm },
  empty: { textAlign: 'center', color: colors.muted, marginTop: spacing.xl },
});
