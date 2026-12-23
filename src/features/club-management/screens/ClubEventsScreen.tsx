import { Redirect, Stack, router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { eventsApi } from '@/features/events/api';
import type { EventSummary } from '@/features/events/types';
import { useAuth } from '@/features/auth';
import { messageOf } from '@/shared/lib/errors';
import { Button } from '@/shared/ui/controls';

// Events of one club, with entry to creating a new one.
export default function ClubEventsScreen() {
  const { clubId } = useLocalSearchParams<{ clubId: string }>();
  const { status } = useAuth();
  const [events, setEvents] = useState<EventSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== 'signedIn') return;
    eventsApi
      .list(`clubId=${clubId}&limit=100`)
      .then(setEvents)
      .catch((e) => setError(messageOf(e)));
  }, [status, clubId]);

  if (status === 'signedOut') return <Redirect href="/login" />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Etkinlikler' }} />
      <Button label="Yeni etkinlik" onPress={() => router.push(`/manage/${clubId}/new` as Href)} />
      {events === null && !error ? (
        <ActivityIndicator style={styles.center} />
      ) : (
        <FlatList
          data={events ?? []}
          keyExtractor={(e) => e.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.muted}>{error ?? 'Bu kulübün etkinliği yok.'}</Text>}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push(`/manage/event/${item.id}` as Href)}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.muted}>{new Date(item.startAt).toLocaleString('tr-TR')}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa', padding: 16 },
  center: { marginTop: 24 },
  list: { gap: 12, paddingTop: 12 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, gap: 4, borderWidth: 1, borderColor: '#e4e4e7' },
  title: { fontSize: 16, fontWeight: '600', color: '#18181b' },
  muted: { color: '#71717a', fontSize: 13, marginTop: 12 },
});
