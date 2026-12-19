import { Redirect, Stack, router, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { applicationsApi } from '@/features/applications/api';
import { useAuth } from '@/features/auth';
import { messageOf } from '@/shared/lib/errors';
import { Button } from '@/shared/ui/controls';
import { eventsApi } from '../api';
import type { EventDetail } from '../types';

// Statuses from which a student may withdraw.
const WITHDRAWABLE = ['PENDING', 'ACCEPTED', 'WAITLISTED'];

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status } = useAuth();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Captured once per load so render stays pure.
  const [nowMs, setNowMs] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      setEvent(await eventsApi.get(id));
      setNowMs(Date.now());
      setError(null);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (status !== 'signedIn') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [status, load]);

  async function act(run: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await run();
      await load();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  }

  if (status === 'signedOut') {
    return <Redirect href="/login" />;
  }
  if (loading) {
    return <ActivityIndicator style={styles.center} />;
  }
  if (!event) {
    return <Text style={styles.error}>{error ?? 'Etkinlik bulunamadı.'}</Text>;
  }

  const now = nowMs;
  // A withdrawn application does not block a new one while the window is open.
  const canApply =
    event.status === 'PUBLISHED' &&
    (event.applicationStatus === null || event.applicationStatus === 'WITHDRAWN') &&
    now >= new Date(event.applicationStartAt).getTime() &&
    now < new Date(event.applicationEndAt).getTime();
  const canWithdraw =
    event.status === 'PUBLISHED' &&
    event.applicationStatus !== null &&
    WITHDRAWABLE.includes(event.applicationStatus) &&
    now < new Date(event.startAt).getTime();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Etkinlik' }} />
      <Text style={styles.title}>{event.name}</Text>
      <Text style={styles.muted}>Başlangıç: {new Date(event.startAt).toLocaleString('tr-TR')}</Text>
      <Text style={styles.muted}>Bitiş: {new Date(event.endAt).toLocaleString('tr-TR')}</Text>
      <Text style={styles.muted}>
        Başvuru: {new Date(event.applicationStartAt).toLocaleString('tr-TR')} – {new Date(event.applicationEndAt).toLocaleString('tr-TR')}
      </Text>
      {event.location && <Text style={styles.body}>Konum: {event.location}</Text>}
      {event.onlineLink && <Text style={styles.body}>Bağlantı: {event.onlineLink}</Text>}
      {event.description && <Text style={styles.body}>{event.description}</Text>}

      {event.applicationStatus && (
        <View style={styles.statusBox}>
          <Text style={styles.statusText}>Başvurun: {event.applicationStatus}</Text>
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {event.applicationStatus === 'ACCEPTED' && (
        <Button label="Yoklama için QR tara" onPress={() => router.push('/scan' as Href)} />
      )}
      {canApply && (
        <Button label="Başvur" disabled={busy} onPress={() => void act(() => applicationsApi.apply(event.id))} />
      )}
      {canWithdraw && (
        <Button
          label="Başvuruyu geri çek"
          variant="danger"
          disabled={busy}
          onPress={() => void act(() => applicationsApi.withdraw(event.id))}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: '#18181b' },
  body: { fontSize: 15, color: '#27272a', marginTop: 8, lineHeight: 22 },
  muted: { fontSize: 13, color: '#71717a' },
  error: { color: '#b91c1c', marginTop: 8 },
  statusBox: { marginTop: 12, backgroundColor: '#eff6ff', borderRadius: 8, padding: 12 },
  statusText: { color: '#1d4ed8', fontWeight: '600' },
});
