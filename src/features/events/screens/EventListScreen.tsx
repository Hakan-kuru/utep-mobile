import { Redirect, Stack, router, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { messageOf } from '@/shared/lib/errors';
import { useAuth } from '@/features/auth';
import { eventsApi } from '../api';
import type { EventSummary } from '../types';

// Upcoming events for the signed-in student.
export default function EventListScreen() {
  const { status, logout, user } = useAuth();
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await eventsApi.list('upcoming=true&limit=50');
      setEvents(list);
      setError(null);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (status !== 'signedIn') return;
    // Fetch on mount / sign-in; state is set only after the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [status, load]);

  if (status === 'signedOut') {
    return <Redirect href="/login" />;
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Etkinlikler',
          headerRight: () => (
            <View style={styles.headerActions}>
              <Pressable onPress={() => router.push('/clubs' as Href)} hitSlop={8}>
                <Text style={styles.link}>Kulüpler</Text>
              </Pressable>
              {user?.systemRole === 'ADMIN' && (
                <Pressable onPress={() => router.push('/admin' as Href)} hitSlop={8}>
                  <Text style={styles.link}>Admin</Text>
                </Pressable>
              )}
              <Pressable onPress={() => router.push('/manage' as Href)} hitSlop={8}>
                <Text style={styles.link}>Yönetim</Text>
              </Pressable>
              <Pressable onPress={() => void logout()} hitSlop={8}>
                <Text style={styles.link}>Çıkış</Text>
              </Pressable>
            </View>
          ),
        }}
      />
      {loading ? (
        <ActivityIndicator style={styles.center} />
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          contentContainerStyle={events.length === 0 ? styles.center : styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void load();
              }}
            />
          }
          ListEmptyComponent={<Text style={styles.muted}>{error ?? 'Yaklaşan etkinlik yok.'}</Text>}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push(`/events/${item.id}` as Href)}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.muted}>
                {new Date(item.startAt).toLocaleString('tr-TR')} · {item.eventType === 'ONLINE' ? 'Online' : item.location ?? 'Fiziksel'}
              </Text>
              {item.applicationStatus && <Text style={styles.badge}>Başvuru: {item.applicationStatus}</Text>}
            </Pressable>
          )}
        />
      )}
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
  badge: { marginTop: 4, color: '#1d4ed8', fontSize: 13, fontWeight: '600' },
  link: { color: '#2563eb', fontSize: 15 },
  headerActions: { flexDirection: 'row', gap: 16 },
});
