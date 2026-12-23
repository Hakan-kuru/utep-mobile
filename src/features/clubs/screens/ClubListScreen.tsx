import { Stack, router, type Href } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';

import { messageOf } from '@/shared/lib/errors';
import { clubsApi } from '../api';
import type { ClubSummary } from '../types';

// Approved clubs; public, so no sign-in is required.
export default function ClubListScreen() {
  const [clubs, setClubs] = useState<ClubSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    try {
      setClubs(await clubsApi.list());
      setError(null);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // Filtering is client-side; the backend list has no query parameter yet.
  const visible = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return q ? clubs.filter((c) => c.name.toLocaleLowerCase('tr-TR').includes(q)) : clubs;
  }, [clubs, search]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Kulüpler' }} />
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Kulüp ara"
        style={styles.search}
        autoCapitalize="none"
      />
      {loading ? (
        <ActivityIndicator style={styles.center} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          contentContainerStyle={visible.length === 0 ? styles.center : styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void load();
              }}
            />
          }
          ListEmptyComponent={<Text style={styles.muted}>{error ?? 'Kulüp bulunamadı.'}</Text>}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push(`/clubs/${item.id}` as Href)}>
              <Text style={styles.title}>{item.name}</Text>
              {item.description ? (
                <Text style={styles.muted} numberOfLines={2}>
                  {item.description}
                </Text>
              ) : null}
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
  search: {
    margin: 16,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: '#d4d4d8',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
  },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, gap: 4, borderWidth: 1, borderColor: '#e4e4e7' },
  title: { fontSize: 16, fontWeight: '600', color: '#18181b' },
  muted: { color: '#71717a', fontSize: 13 },
});
