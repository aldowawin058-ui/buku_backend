import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
  Buku: undefined;
  BuatPesanan: undefined;
  Riwayat: undefined;
  DetailPesanan: { id: number };
  PoinPromo: undefined;
  Notifikasi: undefined;
  Profil: undefined;
  AdminDashboard: undefined;
  AdminPesanan: undefined;
  AdminBuku: undefined;
  AdminUlasan: undefined;
};
export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
