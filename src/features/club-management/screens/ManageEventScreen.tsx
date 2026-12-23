import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { applicationsApi } from '@/features/applications/api';
import type { ManagerApplication } from '@/features/applications/types';
import { attendanceApi } from '@/features/attendance/api';
import type { AttendanceRow } from '@/features/attendance/types';
import { eventsApi } from '@/features/events/api';
import type { EventSummary } from '@/features/events/types';
import { useAuth } from '@/features/auth';
import { messageOf } from '@/shared/lib/errors';
import { Button } from '@/shared/ui/controls';

// Manager's view of one event: applications, attendance and the QR code.
export default function ManageEventScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { status } = useAuth();
  const [event, setEvent] = useState<EventSummary | null>(null);
  const [applications, setApplications] = useState<ManagerApplication[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [qrToken, setQrToken] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [ev, apps, att] = await Promise.all([
        eventsApi.get(eventId),
        applicationsApi.listForEvent(eventId),
        // Attendance records only exist once the event has started; empty before that.
        attendanceApi.listForEvent(eventId).catch(() => [] as AttendanceRow[]),
      ]);
      setEvent(ev);
      setApplications(apps);
      setAttendance(att);
      setError(null);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (status !== 'signedIn') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [status, load]);

  // The attendance QR rotates every 30 seconds on the server; refresh it every 10.
  useEffect(() => {
    if (!showQr || status !== 'signedIn') return;
    let active = true;
    const fetchQr = async () => {
      try {
        const token = await attendanceApi.qrToken(eventId);
        if (active) setQrToken(token);
      } catch (e) {
        if (active) setError(messageOf(e));
      }
    };
    void fetchQr();
    const timer = setInterval(fetchQr, 10_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [showQr, status, eventId]);

  // Runs a manager action, then reloads so the lists reflect the server state.
  async function act(key: string, run: () => Promise<unknown>) {
    setBusyId(key);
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
  if (loading) return <ActivityIndicator style={styles.center} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: event?.name ?? 'Etkinlik' }} />
      {error && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.section}>Başvurular ({applications.length})</Text>
      {applications.length === 0 && <Text style={styles.muted}>Henüz başvuru yok.</Text>}
      {applications.map((app) => (
        <View key={app.id} style={styles.card}>
          <Text style={styles.title}>
            {app.user.firstName} {app.user.lastName} · {app.user.studentNumber}
          </Text>
          <Text style={styles.muted}>Durum: {app.status}</Text>
          <View style={styles.actions}>
            {app.status !== 'ACCEPTED' && (
              <Button label="Kabul" disabled={busyId !== null} onPress={() => act(`accept-${app.id}`, () => applicationsApi.accept(app.id))} />
            )}
            {app.status !== 'WAITLISTED' && app.status !== 'ACCEPTED' && (
              <Button label="Bekleme" variant="secondary" disabled={busyId !== null} onPress={() => act(`waitlist-${app.id}`, () => applicationsApi.waitlist(app.id))} />
            )}
            {app.status !== 'REJECTED' && (
              <Button label="Reddet" variant="danger" disabled={busyId !== null} onPress={() => act(`reject-${app.id}`, () => applicationsApi.reject(app.id))} />
            )}
          </View>
        </View>
      ))}

      <Text style={styles.section}>Yoklama QR</Text>
      {showQr ? (
        <View style={styles.qrBox}>
          {qrToken ? <QRCode value={qrToken} size={240} /> : <ActivityIndicator />}
          <Text style={styles.muted}>Öğrenciler bu kodu taramalı. Kod 30 saniyede bir yenilenir.</Text>
          <Button
            label="QR'ı kapat"
            variant="secondary"
            onPress={() => {
              setShowQr(false);
              setQrToken(null);
            }}
          />
        </View>
      ) : (
        <Button label="QR göster" onPress={() => setShowQr(true)} />
      )}

      <Text style={styles.section}>Yoklama ({attendance.length})</Text>
      {attendance.length === 0 && <Text style={styles.muted}>Etkinlik başlayınca kayıtlar oluşur.</Text>}
      {attendance.map((row) => (
        <View key={row.id} style={styles.card}>
          <Text style={styles.title}>
            {row.application.user.firstName} {row.application.user.lastName}
          </Text>
          <Text style={styles.muted}>Yoklama: {row.status ?? 'Kaydedilmedi'}</Text>
          <View style={styles.actions}>
            {row.status !== 'ATTENDED' && (
              <Button label="Katıldı" disabled={busyId !== null} onPress={() => act(`att-${row.id}`, () => attendanceApi.setStatus(row.id, 'ATTENDED'))} />
            )}
            {row.status !== 'NOT_ATTENDED' && row.status !== null && (
              <Button label="Katılmadı" variant="secondary" disabled={busyId !== null} onPress={() => act(`abs-${row.id}`, () => attendanceApi.setStatus(row.id, 'NOT_ATTENDED'))} />
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10 },
  center: { flex: 1, marginTop: 32 },
  section: { fontSize: 17, fontWeight: '700', marginTop: 12, color: '#18181b' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 12, gap: 4, borderWidth: 1, borderColor: '#e4e4e7' },
  title: { fontSize: 15, fontWeight: '600', color: '#18181b' },
  muted: { color: '#71717a', fontSize: 13 },
  error: { color: '#b91c1c' },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  qrBox: { alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 10, padding: 16, borderWidth: 1, borderColor: '#e4e4e7' },
});
