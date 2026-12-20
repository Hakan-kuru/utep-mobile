import { Redirect, Stack, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/ui/controls';
import { messageOf } from '@/shared/lib/errors';
import { useAuth } from '@/features/auth';
import { adminApi } from '../api';
import type { PresidencyTransfer } from '../types';

// Pending presidency transfer requests. Admin approves or rejects; the
// backend closes the old president and promotes the candidate on approval.
export default function PresidencyApprovalScreen() {
  const { status, user } = useAuth();
  const [transfers, setTransfers] = useState<PresidencyTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setTransfers(await adminApi.presidencyTransfers());
      setError(null);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (status !== 'signedIn' || user?.systemRole !== 'ADMIN') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [status, user, load]);

  async function act(transferId: string, run: () => Promise<void>) {
    setBusyId(transferId);
    setError(null);
    try {
      await run();
      await load();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusyId(null);
    }
  }

  if (status === 'signedOut') return <Redirect href="/login" />;
  if (status === 'signedIn' && user?.systemRole !== 'ADMIN') return <Redirect href={"/events" as Href} />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Başkanlık devirleri' }} />
      {loading ? (
        <ActivityIndicator style={styles.center} />
      ) : (
        <FlatList
          data={transfers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={transfers.length === 0 ? styles.center : styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void load();
              }}
            />
          }
          ListEmptyComponent={<Text style={styles.muted}>{error ?? 'Bekleyen talep yok.'}</Text>}
          renderItem={({ item }) => {
            const busy = busyId === item.id;
            return (
              <View style={styles.card}>
                <Text style={styles.title}>Kulüp: {item.club.name}</Text>
                <Text style={styles.muted}>
                  Talep eden başkan: {item.requestedBy.firstName} {item.requestedBy.lastName}
                </Text>
                <Text style={styles.muted}>
                  Aday: {item.candidate.firstName} {item.candidate.lastName}
                </Text>
                <View style={styles.actions}>
                  <Button label="Onayla" disabled={busy} onPress={() => void act(item.id, () => adminApi.approveTransfer(item.id))} />
                  <Button label="Reddet" variant="danger" disabled={busy} onPress={() => void act(item.id, () => adminApi.rejectTransfer(item.id))} />
                </View>
              </View>
            );
          }}
        />
      )}
      {error && transfers.length > 0 && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, gap: 4, borderWidth: 1, borderColor: '#e4e4e7' },
  title: { fontSize: 16, fontWeight: '600', color: '#18181b' },
  muted: { color: '#71717a', fontSize: 13 },
  actions: { flexDirection: 'row', gap: 8 },
  error: { color: '#b91c1c', padding: 16 },
});
