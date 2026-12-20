import { Redirect, Stack, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Button, Chip } from '@/shared/ui/controls';
import { messageOf } from '@/shared/lib/errors';
import { useAuth } from '@/features/auth';
import { adminApi } from '../api';
import type { ClubRequest, ClubStatus } from '../types';

const FILTERS: ClubStatus[] = ['PENDING', 'APPROVED', 'SUSPENDED', 'REJECTED'];

// Club approval queue. Actions depend on the club's current status:
// PENDING → approve/reject, APPROVED → suspend, SUSPENDED → re-approve.
export default function ClubApprovalScreen() {
  const { status, user } = useAuth();
  const [filter, setFilter] = useState<ClubStatus>('PENDING');
  const [clubs, setClubs] = useState<ClubRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (next: ClubStatus) => {
    try {
      setClubs(await adminApi.clubs(next));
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
    void load(filter);
  }, [status, user, filter, load]);

  async function act(clubId: string, run: () => Promise<void>) {
    setBusyId(clubId);
    setError(null);
    try {
      await run();
      await load(filter);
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
      <Stack.Screen options={{ title: 'Kulüp onayları' }} />
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Chip
            key={f}
            label={f}
            selected={filter === f}
            onPress={() => {
              setFilter(f);
              setLoading(true);
            }}
          />
        ))}
      </View>
      {loading ? (
        <ActivityIndicator style={styles.center} />
      ) : (
        <FlatList
          data={clubs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={clubs.length === 0 ? styles.center : styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void load(filter);
              }}
            />
          }
          ListEmptyComponent={<Text style={styles.muted}>{error ?? 'Kayıt yok.'}</Text>}
          renderItem={({ item }) => {
            const busy = busyId === item.id;
            return (
              <View style={styles.card}>
                <Text style={styles.title}>{item.name}</Text>
                {item.description ? <Text style={styles.muted}>{item.description}</Text> : null}
                <Text style={styles.muted}>
                  Temsilci: {item.representative.firstName} {item.representative.lastName}
                </Text>
                <View style={styles.actions}>
                  {item.status === 'PENDING' && (
                    <>
                      <Button label="Onayla" disabled={busy} onPress={() => void act(item.id, () => adminApi.approveClub(item.id))} />
                      <Button label="Reddet" variant="danger" disabled={busy} onPress={() => void act(item.id, () => adminApi.rejectClub(item.id))} />
                    </>
                  )}
                  {item.status === 'APPROVED' && (
                    <Button label="Askıya al" variant="danger" disabled={busy} onPress={() => void act(item.id, () => adminApi.suspendClub(item.id))} />
                  )}
                  {item.status === 'SUSPENDED' && (
                    <Button label="Yeniden onayla" disabled={busy} onPress={() => void act(item.id, () => adminApi.approveClub(item.id))} />
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
      {error && clubs.length > 0 && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  list: { padding: 16, paddingTop: 0, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, gap: 4, borderWidth: 1, borderColor: '#e4e4e7' },
  title: { fontSize: 16, fontWeight: '600', color: '#18181b' },
  muted: { color: '#71717a', fontSize: 13 },
  actions: { flexDirection: 'row', gap: 8 },
  error: { color: '#b91c1c', padding: 16 },
});
