import { Redirect, Stack, router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/features/auth';
import { messageOf } from '@/shared/lib/errors';
import { clubManagementApi } from '../api';
import type { ManagedClub } from '../types';

// Entry point for club managers: the clubs they can manage.
export default function ManagedClubsScreen() {
  const { status } = useAuth();
  const [clubs, setClubs] = useState<ManagedClub[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== 'signedIn') return;
    clubManagementApi
      .managedClubs()
      .then(setClubs)
      .catch((e) => setError(messageOf(e)));
  }, [status]);

  if (status === 'signedOut') return <Redirect href="/login" />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Yönetim' }} />
      {clubs === null && !error ? (
        <ActivityIndicator style={styles.center} />
      ) : (
        <FlatList
          data={clubs ?? []}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.muted}>{error ?? 'Yönettiğin onaylı kulüp yok.'}</Text>}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push(`/manage/${item.id}` as Href)}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.muted}>Rolün: {item.role}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  center: { flex: 1, alignSelf: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 12, flexGrow: 1 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, gap: 4, borderWidth: 1, borderColor: '#e4e4e7' },
  title: { fontSize: 16, fontWeight: '600', color: '#18181b' },
  muted: { color: '#71717a', fontSize: 13 },
});
