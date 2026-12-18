import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '../theme/colors';

export default function Logo({ size = 96, tampilNama = true }: { size?: number; tampilNama?: boolean }) {
  return (
    <View style={styles.wrap}>
      <Image
        source={require('../../assets/logo.png')}
        style={{ width: size, height: size }}
        contentFit="contain"
        transition={200}
        cachePolicy="memory-disk"
      />
      {tampilNama ? <Text style={styles.name}>BukuKu</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginBottom: 16 },
  name: { marginTop: 8, fontSize: 26, fontWeight: '800', color: colors.primary },
});
