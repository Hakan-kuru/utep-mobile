import { Redirect, Stack, router, useLocalSearchParams, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { useAuth } from '@/features/auth';
import { messageOf } from '@/shared/lib/errors';
import { Button, Chip } from '@/shared/ui/controls';
import { clubManagementApi } from '../api';

// Dates are typed as local time, e.g. 2026-12-20T14:30.
function toIso(value: string): string | null {
  const date = new Date(value);
  return value.trim() && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
}

export default function NewEventScreen() {
  const { clubId } = useLocalSearchParams<{ clubId: string }>();
  const { status } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [eventType, setEventType] = useState<'PHYSICAL' | 'ONLINE'>('PHYSICAL');
  const [location, setLocation] = useState('');
  const [onlineLink, setOnlineLink] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [applicationStartAt, setApplicationStartAt] = useState('');
  const [applicationEndAt, setApplicationEndAt] = useState('');
  const [applicationType, setApplicationType] = useState<'PUBLIC' | 'APPROVAL_REQUIRED'>('PUBLIC');
  const [capacity, setCapacity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'signedOut') return <Redirect href="/login" />;

  async function onSubmit() {
    const dates = {
      startAt: toIso(startAt),
      endAt: toIso(endAt),
      applicationStartAt: toIso(applicationStartAt),
      applicationEndAt: toIso(applicationEndAt),
    };
    if (!name.trim()) return setError('Etkinlik adı gerekli.');
    if (Object.values(dates).some((d) => d === null)) {
      return setError('Tarihler YYYY-AA-GGTSS:DD biçiminde olmalı, örn. 2026-12-20T14:30.');
    }
    const cap = capacity.trim() ? Number(capacity) : null;
    if (cap !== null && (!Number.isInteger(cap) || cap <= 0)) {
      return setError('Kapasite pozitif bir tam sayı olmalı ya da boş bırakılmalı.');
    }

    setError(null);
    setSubmitting(true);
    try {
      await clubManagementApi.createEvent(clubId, {
        name: name.trim(),
        description: description.trim() || undefined,
        eventType,
        location: eventType === 'PHYSICAL' ? location.trim() || undefined : undefined,
        onlineLink: eventType === 'ONLINE' ? onlineLink.trim() || undefined : undefined,
        // Non-null after the check above.
        startAt: dates.startAt as string,
        endAt: dates.endAt as string,
        applicationStartAt: dates.applicationStartAt as string,
        applicationEndAt: dates.applicationEndAt as string,
        applicationType,
        capacity: cap,
      });
      router.replace(`/manage/${clubId}` as Href);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Yeni etkinlik' }} />
      <Text style={styles.label}>Ad</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} />
      <Text style={styles.label}>Açıklama</Text>
      <TextInput style={[styles.input, styles.multiline]} value={description} onChangeText={setDescription} multiline />

      <Text style={styles.label}>Tür</Text>
      <Row>
        <Chip label="Fiziksel" selected={eventType === 'PHYSICAL'} onPress={() => setEventType('PHYSICAL')} />
        <Chip label="Online" selected={eventType === 'ONLINE'} onPress={() => setEventType('ONLINE')} />
      </Row>
      {eventType === 'PHYSICAL' ? (
        <>
          <Text style={styles.label}>Konum</Text>
          <TextInput style={styles.input} value={location} onChangeText={setLocation} />
        </>
      ) : (
        <>
          <Text style={styles.label}>Online bağlantı (https://…)</Text>
          <TextInput style={styles.input} value={onlineLink} onChangeText={setOnlineLink} autoCapitalize="none" />
        </>
      )}

      <Text style={styles.label}>Başlangıç (2026-12-20T14:30)</Text>
      <TextInput style={styles.input} value={startAt} onChangeText={setStartAt} autoCapitalize="none" />
      <Text style={styles.label}>Bitiş</Text>
      <TextInput style={styles.input} value={endAt} onChangeText={setEndAt} autoCapitalize="none" />
      <Text style={styles.label}>Başvuru başlangıcı</Text>
      <TextInput style={styles.input} value={applicationStartAt} onChangeText={setApplicationStartAt} autoCapitalize="none" />
      <Text style={styles.label}>Başvuru bitişi</Text>
      <TextInput style={styles.input} value={applicationEndAt} onChangeText={setApplicationEndAt} autoCapitalize="none" />

      <Text style={styles.label}>Başvuru türü</Text>
      <Row>
        <Chip label="Herkese açık" selected={applicationType === 'PUBLIC'} onPress={() => setApplicationType('PUBLIC')} />
        <Chip
          label="Onaylı"
          selected={applicationType === 'APPROVAL_REQUIRED'}
          onPress={() => setApplicationType('APPROVAL_REQUIRED')}
        />
      </Row>

      <Text style={styles.label}>Kapasite (boş = sınırsız)</Text>
      <TextInput style={styles.input} value={capacity} onChangeText={setCapacity} keyboardType="number-pad" />

      {error && <Text style={styles.error}>{error}</Text>}
      <Button label="Yayınla" onPress={onSubmit} disabled={submitting} />
    </ScrollView>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <ScrollView horizontal contentContainerStyle={styles.row} showsHorizontalScrollIndicator={false}>{children}</ScrollView>;
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 6 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 10, color: '#3f3f46' },
  input: { borderWidth: 1, borderColor: '#d4d4d8', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, backgroundColor: '#fff' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  error: { color: '#b91c1c', marginTop: 8 },
});
