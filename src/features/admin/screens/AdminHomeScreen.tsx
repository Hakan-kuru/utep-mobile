import { Redirect, Stack, router, type Href } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/shared/ui/controls';
import { messageOf } from '@/shared/lib/errors';
import { useAuth } from '@/features/auth';
import { adminApi } from '../api';

// Admin entry point. Non-admins are redirected away.
export default function AdminHomeScreen() {
  const { status, user } = useAuth();
  const [eventId, setEventId] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (status === 'signedOut') return <Redirect href="/login" />;
  if (status === 'signedIn' && user?.systemRole !== 'ADMIN') return <Redirect href={"/events" as Href} />;

  async function cancelEvent() {
    setBusy(true);
    setNotice(null);
    try {
      await adminApi.cancelEvent(eventId.trim());
      setNotice('Etkinlik iptal edildi.');
      setEventId('');
    } catch (e) {
      setNotice(messageOf(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Admin' }} />
      <Button label="Kulüp onayları" onPress={() => router.push('/admin/clubs' as Href)} />
      <Button label="Başkanlık devirleri" onPress={() => router.push('/admin/presidency' as Href)} />

      <View style={styles.section}>
        <Text style={styles.heading}>Etkinlik iptali</Text>
        <Text style={styles.muted}>Etkinlik kimliğini (UUID) girerek iptal edin. Kayıt, admin olarak loglanır.</Text>
        <TextInput
          value={eventId}
          onChangeText={setEventId}
          placeholder="Etkinlik ID"
          autoCapitalize="none"
          style={styles.input}
        />
        <Button
          label="Etkinliği iptal et"
          variant="danger"
          disabled={busy || eventId.trim().length === 0}
          onPress={() => void cancelEvent()}
        />
        {notice && <Text style={styles.muted}>{notice}</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, backgroundColor: '#fafafa' },
  section: { gap: 8, marginTop: 24, backgroundColor: '#fff', borderRadius: 10, padding: 14, borderWidth: 1, borderColor: '#e4e4e7' },
  heading: { fontSize: 16, fontWeight: '600', color: '#18181b' },
  muted: { color: '#71717a', fontSize: 13 },
  input: { borderWidth: 1, borderColor: '#d4d4d8', borderRadius: 8, padding: 10, backgroundColor: '#fff' },
});
