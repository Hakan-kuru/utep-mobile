import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/ui/controls';
import { messageOf } from '@/shared/lib/errors';
import { useAuth } from '@/features/auth';
import { clubsApi } from '../api';
import type { ClubDetail } from '../types';

// Club info plus follow / leave actions for the signed-in student.
export default function ClubDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status } = useAuth();
  const [club, setClub] = useState<ClubDetail | null>(null);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const detail = await clubsApi.get(id);
      setClub(detail);
      if (status === 'signedIn') {
        const follows = await clubsApi.myFollows();
        setFollowing(follows.some((c) => c.id === id));
      }
      setError(null);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
    }
  }, [id, status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function act(run: () => Promise<void>, successMessage?: string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await run();
      if (successMessage) setNotice(successMessage);
      await load();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <ActivityIndicator style={styles.center} />;
  }
  if (!club) {
    return <Text style={styles.error}>{error ?? 'Kulüp bulunamadı.'}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Kulüp' }} />
      <Text style={styles.title}>{club.name}</Text>
      {club.description ? <Text style={styles.body}>{club.description}</Text> : null}

      {status === 'signedIn' && (
        <View style={styles.section}>
          {following ? (
            <Button
              label="Takipten çık"
              variant="secondary"
              disabled={busy}
              onPress={() => void act(() => clubsApi.unfollow(club.id))}
            />
          ) : (
            <Button
              label="Takip et"
              disabled={busy}
              onPress={() => void act(() => clubsApi.follow(club.id))}
            />
          )}
          {club.myRole === 'PRESIDENT' ? (
            <Text style={styles.muted}>Başkan, başkanlığı devretmeden kulüpten ayrılamaz.</Text>
          ) : club.myRole ? (
            <Button
              label="Üyelikten ayrıl"
              variant="danger"
              disabled={busy}
              onPress={() => void act(() => clubsApi.leave(club.id), 'Üyelik sonlandırıldı.')}
            />
          ) : null}
        </View>
      )}

      {notice && <Text style={styles.notice}>{notice}</Text>}
      {error && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12, backgroundColor: '#fafafa', flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: '#18181b' },
  body: { fontSize: 15, color: '#3f3f46', lineHeight: 22 },
  section: { gap: 4 },
  notice: { color: '#15803d' },
  muted: { color: '#71717a', fontSize: 13 },
  error: { color: '#b91c1c', padding: 16 },
});
