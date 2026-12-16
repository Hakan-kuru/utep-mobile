import { Link, Stack, router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { OptionList, type Option } from '@/components/option-list';
import { ApiError, request } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { messageOf } from '@/lib/errors';

interface UniversitySummary {
  id: string;
  name: string;
}

export default function LoginScreen() {
  const { login } = useAuth();
  const [universities, setUniversities] = useState<Option[]>([]);
  const [universityId, setUniversityId] = useState<string | null>(null);
  const [studentNumber, setStudentNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    request<UniversitySummary[]>('/universities', { auth: false })
      .then((list) => setUniversities(list.map((u) => ({ id: u.id, label: u.name }))))
      .catch(() => setError('Üniversiteler yüklenemedi. Bağlantını kontrol et.'));
  }, []);

  async function onSubmit() {
    if (!universityId || !studentNumber.trim() || !password) {
      setError('Üniversite, öğrenci numarası ve şifre gerekli.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await login(universityId, studentNumber.trim(), password);
      router.replace('/events' as Href);
    } catch (e) {
      setError(e instanceof ApiError && e.status === 401 ? 'Bilgiler hatalı.' : messageOf(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Giriş' }} />
      <Text style={styles.label}>Üniversite</Text>
      <OptionList options={universities} selectedId={universityId} onSelect={setUniversityId} />

      <Text style={styles.label}>Öğrenci numarası</Text>
      <TextInput style={styles.input} value={studentNumber} onChangeText={setStudentNumber} autoCapitalize="none" />

      <Text style={styles.label}>Şifre</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={[styles.button, submitting && styles.buttonDisabled]} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Giriş yap</Text>}
      </Pressable>

      <View style={styles.footer}>
        <Link href="/register">Hesabın yok mu? Kayıt ol</Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 8 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 12, color: '#3f3f46' },
  input: {
    borderWidth: 1,
    borderColor: '#d4d4d8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  error: { color: '#b91c1c', marginTop: 8 },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  footer: { alignItems: 'center', marginTop: 16 },
});
