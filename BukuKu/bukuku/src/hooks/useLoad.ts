import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Memuat data setiap layar difokuskan: useState untuk data/loading/error, useCallback agar fungsi stabil.
export function useLoad<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const muat = useCallback(
    async (refresh = false) => {
      if (refresh) setRefreshing(true);
      try {
        setError(null);
        setData(await loader());
      } catch (e: any) {
        setError(e?.message ?? 'Gagal memuat data.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [loader]
  );

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat])
  );

  return { data, loading, refreshing, error, muat, refresh: () => muat(true) };
}
