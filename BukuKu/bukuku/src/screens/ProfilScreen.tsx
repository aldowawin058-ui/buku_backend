import React, { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { Button, Card, Input, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { hapusAkun, updateProfil } from '../api/pesanan';
import { colors, spacing } from '../theme/colors';
import { ScreenProps } from '../navigation/types';

export default function ProfilScreen(_: ScreenProps<'Profil'>) {
  const { user, token, setUser, logout } = useAuth();
  const [nama, setNama] = useState(user?.nama ?? '');
  const [alamat, setAlamat] = useState(user?.alamat ?? '');
  const [noHp, setNoHp] = useState(user?.no_hp ?? '');
  const [saving, setSaving] = useState(false);
  const [pesan, setPesan] = useState('');
  const [error, setError] = useState('');

  const simpan = async () => {
    if (!nama.trim()) {
      setError('Nama tidak boleh kosong.');
      return;
    }
    setSaving(true);
    setError('');
    setPesan('');
    try {
      const res = await updateProfil(token!, { nama: nama.trim(), alamat: alamat.trim(), no_hp: noHp.trim() });
      setUser(res.user);
      setPesan('Profil berhasil disimpan.');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const hapus = () => {
    Alert.alert('Hapus akun?', 'Seluruh data pesanan, poin, dan ulasan Anda akan dihapus permanen.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await hapusAkun(token!);
            await logout();
          } catch (e: any) {
            setError(e.message);
          }
        },
      },
    ]);
  };

  return (
    <Screen>
      <Card>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.role}>{user?.role === 'admin' ? 'Admin / Pemilik Toko Buku' : `Pelanggan, ${user?.poin ?? 0} poin`}</Text>
      </Card>
      <Input label="Nama" value={nama} onChangeText={setNama} />
      <Input label="No. HP" value={noHp} onChangeText={setNoHp} keyboardType="phone-pad" />
      <Input label="Alamat" value={alamat} onChangeText={setAlamat} multiline />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {pesan ? <Text style={styles.ok}>{pesan}</Text> : null}
      <Button title="Simpan Perubahan" onPress={simpan} loading={saving} />
      <Button title="Keluar" variant="outline" onPress={logout} />
      {user?.role !== 'admin' ? <Button title="Hapus Akun" variant="danger" onPress={hapus} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  email: { fontSize: 16, fontWeight: '700', color: colors.text },
  role: { color: colors.muted, marginTop: 2 },
  error: { color: colors.danger, marginBottom: spacing.sm },
  ok: { color: colors.success, marginBottom: spacing.sm },
});
