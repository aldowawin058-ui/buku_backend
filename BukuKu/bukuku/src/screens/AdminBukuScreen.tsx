import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ErrorView, Input, Loading, Screen } from '../components';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { getBukuAdmin, hapusBuku, tambahBuku, ubahBuku } from '../api/admin';
import { colors, spacing } from '../theme/colors';
import { Buku, rupiah } from '../types';
import { ScreenProps } from '../navigation/types';

export default function AdminBukuScreen(_: ScreenProps<'AdminBuku'>) {
  const { token } = useAuth();
  const loader = useCallback(() => getBukuAdmin(token!).then((r) => r.buku), [token]);
  const { data, loading, error, muat, refreshing, refresh } = useLoad(loader);

  const [editId, setEditId] = useState<number | null>(null);
  const [judul, setJudul] = useState('');
  const [penulis, setPenulis] = useState('');
  const [kategori, setKategori] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [harga, setHarga] = useState('');
  const [stok, setStok] = useState('');
  const [aktif, setAktif] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [info, setInfo] = useState('');

  const reset = () => {
    setEditId(null);
    setJudul('');
    setPenulis('');
    setKategori('');
    setDeskripsi('');
    setHarga('');
    setStok('');
    setAktif(true);
    setFormError('');
  };

  const mulaiEdit = (b: Buku) => {
    setEditId(b.id);
    setJudul(b.judul);
    setPenulis(b.penulis);
    setKategori(b.kategori);
    setDeskripsi(b.deskripsi ?? '');
    setHarga(String(b.harga));
    setStok(String(b.stok));
    setAktif(b.aktif);
    setFormError('');
    setInfo('');
  };

  const simpan = async () => {
    const h = parseInt(harga.replace(/\D/g, ''), 10);
    const s = stok.trim() === '' ? 0 : parseInt(stok.replace(/\D/g, ''), 10);
    if (!judul.trim() || !penulis.trim() || !Number.isFinite(h) || h <= 0) {
      setFormError('Judul, penulis, dan harga (angka lebih dari 0) wajib diisi.');
      return;
    }
    if (!Number.isFinite(s) || s < 0) {
      setFormError('Stok harus berupa angka 0 atau lebih.');
      return;
    }
    setSaving(true);
    setFormError('');
    setInfo('');
    try {
      const body = {
        judul: judul.trim(),
        penulis: penulis.trim(),
        kategori: kategori.trim(),
        deskripsi: deskripsi.trim(),
        harga: h,
        stok: s,
        aktif,
      };
      if (editId) await ubahBuku(token!, editId, body);
      else await tambahBuku(token!, body);
      reset();
      await muat();
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const hapus = (b: Buku) =>
    Alert.alert('Hapus buku?', `"${b.judul}" akan dihapus. Jika sudah pernah dipesan, buku hanya dinonaktifkan.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await hapusBuku(token!, b.id);
            setInfo(res.message);
            if (editId === b.id) reset();
            await muat();
          } catch (e: any) {
            setFormError(e.message);
          }
        },
      },
    ]);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorView pesan={error} onRetry={() => muat()} />;

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <Card>
        <Text style={styles.section}>{editId ? 'Ubah Buku' : 'Tambah Buku'}</Text>
        <Input label="Judul" value={judul} onChangeText={setJudul} placeholder="Contoh: Laskar Pelangi" />
        <Input label="Penulis" value={penulis} onChangeText={setPenulis} placeholder="Nama penulis" />
        <Input label="Kategori" value={kategori} onChangeText={setKategori} placeholder="Contoh: Novel (kosong = Umum)" />
        <Input label="Sinopsis" value={deskripsi} onChangeText={setDeskripsi} multiline placeholder="Keterangan singkat" />
        <View style={styles.row}>
          <View style={styles.flex}>
            <Input label="Harga (Rp)" value={harga} onChangeText={setHarga} keyboardType="number-pad" placeholder="89000" />
          </View>
          <View style={styles.flex}>
            <Input label="Stok" value={stok} onChangeText={setStok} keyboardType="number-pad" placeholder="10" />
          </View>
        </View>
        {editId ? (
          <Button title={aktif ? 'Status: Aktif (ketuk untuk nonaktifkan)' : 'Status: Nonaktif (ketuk untuk aktifkan)'} variant="outline" onPress={() => setAktif(!aktif)} />
        ) : null}
        {formError ? <Text style={styles.error}>{formError}</Text> : null}
        <Button title={editId ? 'Simpan Perubahan' : 'Tambah Buku'} onPress={simpan} loading={saving} />
        {editId ? <Button title="Batal Ubah" variant="outline" onPress={reset} /> : null}
      </Card>
      {info ? <Text style={styles.info}>{info}</Text> : null}

      <Text style={styles.section}>Daftar Buku</Text>
      {(data ?? []).map((b) => (
        <Card key={b.id}>
          <View style={styles.row}>
            <Text style={[styles.nama, styles.flex]}>{b.judul}</Text>
            <Text style={styles.harga}>{rupiah(b.harga)}</Text>
          </View>
          <Text style={styles.muted}>
            {b.penulis} | {b.kategori}
          </Text>
          <Text style={[styles.muted, b.stok === 0 && { color: colors.danger }]}>Stok: {b.stok}</Text>
          {!b.aktif ? <Text style={styles.nonaktif}>Nonaktif</Text> : null}
          <View style={styles.row}>
            <View style={styles.flex}>
              <Button title="Ubah" variant="outline" onPress={() => mulaiEdit(b)} />
            </View>
            <View style={styles.flex}>
              <Button title="Hapus" variant="danger" onPress={() => hapus(b)} />
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  flex: { flex: 1 },
  nama: { fontSize: 16, fontWeight: '700', color: colors.text },
  harga: { fontWeight: '700', color: colors.primary },
  muted: { color: colors.muted, marginTop: 2 },
  nonaktif: { color: colors.danger, fontWeight: '700', marginTop: 2 },
  error: { color: colors.danger, marginBottom: spacing.sm },
  info: { color: colors.success, marginBottom: spacing.md },
});
