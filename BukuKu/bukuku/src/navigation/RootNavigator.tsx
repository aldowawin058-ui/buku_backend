import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { Loading } from '../components';
import { colors } from '../theme/colors';
import { RootStackParamList } from './types';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import BukuScreen from '../screens/BukuScreen';
import BuatPesananScreen from '../screens/BuatPesananScreen';
import RiwayatScreen from '../screens/RiwayatScreen';
import DetailPesananScreen from '../screens/DetailPesananScreen';
import PoinPromoScreen from '../screens/PoinPromoScreen';
import NotifikasiScreen from '../screens/NotifikasiScreen';
import ProfilScreen from '../screens/ProfilScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AdminPesananScreen from '../screens/AdminPesananScreen';
import AdminBukuScreen from '../screens/AdminBukuScreen';
import AdminUlasanScreen from '../screens/AdminUlasanScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.primary, card: '#fff', text: colors.text },
};

export default function RootNavigator() {
  const { user, loading } = useAuth();
  if (loading) return <Loading pesan="Menyiapkan BukuKu..." />;

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerTitleAlign: 'center' }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
          </>
        ) : user.role === 'admin' ? (
          <>
            <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ headerShown: false }} />
            <Stack.Screen name="AdminPesanan" component={AdminPesananScreen} options={{ title: 'Kelola Pesanan' }} />
            <Stack.Screen name="AdminBuku" component={AdminBukuScreen} options={{ title: 'Kelola Buku' }} />
            <Stack.Screen name="AdminUlasan" component={AdminUlasanScreen} options={{ title: 'Ulasan Pelanggan' }} />
            <Stack.Screen name="Profil" component={ProfilScreen} options={{ title: 'Profil' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Buku" component={BukuScreen} options={{ title: 'Katalog Buku' }} />
            <Stack.Screen name="BuatPesanan" component={BuatPesananScreen} options={{ title: 'Buat Pesanan' }} />
            <Stack.Screen name="Riwayat" component={RiwayatScreen} options={{ title: 'Riwayat Pesanan' }} />
            <Stack.Screen name="DetailPesanan" component={DetailPesananScreen} options={{ title: 'Detail Pesanan' }} />
            <Stack.Screen name="PoinPromo" component={PoinPromoScreen} options={{ title: 'Poin dan Promo' }} />
            <Stack.Screen name="Notifikasi" component={NotifikasiScreen} options={{ title: 'Notifikasi' }} />
            <Stack.Screen name="Profil" component={ProfilScreen} options={{ title: 'Profil' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
