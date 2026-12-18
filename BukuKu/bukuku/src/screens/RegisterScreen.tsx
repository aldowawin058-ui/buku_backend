import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Button, Input, Logo, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme/colors';
import { ScreenProps } from '../navigation/types';

export default function RegisterScreen({ navigation }: ScreenProps<'Register'>) {
  const { register } = useAuth();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const daftar = async () => {
    if (!nama.trim() || !email.trim() || !password) {
      setError('Nama, email, dan kata sandi wajib diisi.');
      return;
    }
    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register({ nama: nama.trim(), email, password, no_hp: noHp.trim(), alamat: alamat.trim() });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen header={false}>
      <Logo size={72} />
      <Text style={styles.title}>Daftar Akun</Text>
      <Input label="Nama Lengkap" value={nama} onChangeText={setNama} placeholder="Nama Anda" />
      <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="nama@email.com" />
      <Input label="No. HP" value={noHp} onChangeText={setNoHp} keyboardType="phone-pad" placeholder="08xxxxxxxxxx" />
      <Input label="Alamat" value={alamat} onChangeText={setAlamat} multiline placeholder="Alamat pengiriman" />
      <Input label="Kata Sandi" value={password} onChangeText={setPassword} secureTextEntry placeholder="Minimal 6 karakter" />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Daftar" onPress={daftar} loading={loading} />
      <Button title="Sudah punya akun? Masuk" variant="outline" onPress={() => navigation.navigate('Login')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: spacing.lg },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
