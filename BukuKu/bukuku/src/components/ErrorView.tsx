import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import { colors, spacing } from '../theme/colors';

type Props = { pesan: string; onRetry?: () => void };

export default function ErrorView({ pesan, onRetry }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Terjadi kesalahan</Text>
      <Text style={styles.text}>{pesan}</Text>
      {onRetry ? <Button title="Coba Lagi" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.bg },
  title: { fontSize: 18, fontWeight: '700', color: colors.danger, marginBottom: spacing.sm },
  text: { fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: spacing.md },
});
