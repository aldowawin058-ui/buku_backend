import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Button, Input, Logo, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme/colors';
import { ScreenProps } from '../navigation/types';

export default function LoginScreen({ navigation }: ScreenProps<'Login'>) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const masuk = async () => {
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen header={false}>
      <Logo />
      <Text style={styles.title}>Masuk</Text>
      <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="nama@email.com" />
      <Input label="Kata Sandi" value={password} onChangeText={setPassword} secureTextEntry placeholder="Kata sandi" />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Masuk" onPress={masuk} loading={loading} />
      <Button title="Belum punya akun? Daftar" variant="outline" onPress={() => navigation.navigate('Register')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: spacing.lg },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
