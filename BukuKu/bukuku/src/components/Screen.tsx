import React from 'react';
import { KeyboardAvoidingView, Platform, RefreshControlProps, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme/colors';

type Props = {
  children: React.ReactNode;
  scroll?: boolean; // false untuk layar yang berisi FlatList
  header?: boolean; // true jika layar memakai header bawaan (area aman atas tidak perlu)
  refreshControl?: React.ReactElement<RefreshControlProps>;
};

export default function Screen({ children, scroll = true, header = true, refreshControl }: Props) {
  const edges = header ? (['bottom', 'left', 'right'] as const) : (['top', 'bottom', 'left', 'right'] as const);
  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            refreshControl={refreshControl}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={styles.flexPad}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  flexPad: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
});
