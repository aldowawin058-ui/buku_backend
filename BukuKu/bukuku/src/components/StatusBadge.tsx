import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { Status } from '../types';

const warna: Record<Status, string> = {
  Diterima: '#64748B',
  Diproses: '#0EA5E9',
  Dikemas: '#7C3AED',
  Siap: '#F59E0B',
  Selesai: '#16A34A',
  Dibatalkan: '#DC2626',
};

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <View style={[styles.badge, { backgroundColor: (warna[status] ?? colors.muted) + '22' }]}>
      <Text style={[styles.text, { color: warna[status] ?? colors.muted }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  text: { fontSize: 12, fontWeight: '700' },
});
