import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { request } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { messageOf } from '@/lib/errors';

interface EventDetail {
  id: string;
  name: string;
  description: string | null;
  eventType: 'PHYSICAL' | 'ONLINE';
  status: 'PUBLISHED' | 'COMPLETED' | 'CANCELLED';
  applicationType: 'PUBLIC' | 'APPROVAL_REQUIRED';
  startAt: string;
  endAt: string;
  location: string | null;
  onlineLink: string | null;
  applicationStartAt: string;
  applicationEndAt: string;
  capacity: number | null;
  applicationStatus: string | null;
}

// Statuses that the backend lets a student withdraw from.
const WITHDRAWABLE = ['PENDING', 'ACCEPTED', 'WAITLISTED'];

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status } = useAuth();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Captured once per mount so render stays pure; reloads refresh it.
  const [nowMs, setNowMs] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      setEvent(await request<EventDetail>(`/events/${id}`));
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

  async function act(path: string) {
    setBusy(true);
    setError(null);
    try {
      await request(path, { method: 'POST' });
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
  const canApply =
    event.status === 'PUBLISHED' &&
    event.applicationStatus === null &&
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

      {canApply && (
        <Pressable style={[styles.button, busy && styles.disabled]} disabled={busy} onPress={() => void act(`/events/${event.id}/applications`)}>
          <Text style={styles.buttonText}>Başvur</Text>
        </Pressable>
      )}
      {canWithdraw && (
        <Pressable style={[styles.buttonOutline, busy && styles.disabled]} disabled={busy} onPress={() => void act(`/events/${event.id}/application/withdraw`)}>
          <Text style={styles.buttonOutlineText}>Başvuruyu geri çek</Text>
        </Pressable>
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
  button: { backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  buttonOutline: { borderWidth: 1, borderColor: '#b91c1c', borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  buttonOutlineText: { color: '#b91c1c', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.6 },
});
