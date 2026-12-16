import { Link, Stack, router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { OptionList, type Option } from '@/components/option-list';
import { request } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { messageOf } from '@/lib/errors';

interface UniversityTree {
  id: string;
  name: string;
  faculties: {
    id: string;
    name: string;
    departments: { id: string; name: string }[];
  }[];
}

interface UniversitySummary {
  id: string;
  name: string;
}

export default function RegisterScreen() {
  const { register } = useAuth();
  const [universities, setUniversities] = useState<Option[]>([]);
  const [universityId, setUniversityId] = useState<string | null>(null);
  const [departments, setDepartments] = useState<Option[]>([]);
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    request<UniversitySummary[]>('/universities', { auth: false })
      .then((list) => setUniversities(list.map((u) => ({ id: u.id, label: u.name }))))
      .catch(() => setError('Üniversiteler yüklenemedi. Bağlantını kontrol et.'));
  }, []);

  // Departments are nested under faculties; flatten them into one picker list.
  useEffect(() => {
    if (!universityId) return;
    request<UniversityTree>(`/universities/${universityId}`, { auth: false })
      .then((tree) =>
        setDepartments(
          tree.faculties.flatMap((faculty) =>
            faculty.departments.map((d) => ({ id: d.id, label: `${faculty.name} — ${d.name}` })),
          ),
        ),
      )
      .catch(() => setError('Bölümler yüklenemedi.'));
  }, [universityId]);

  async function onSubmit() {
    if (!universityId || !departmentId) {
      setError('Üniversite ve bölüm seç.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await register({
        email: email.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        studentNumber: studentNumber.trim(),
        universityId,
        departmentId,
      });
      router.replace('/events' as Href);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Kayıt ol' }} />
      <Text style={styles.label}>Üniversite</Text>
      <OptionList
        options={universities}
        selectedId={universityId}
        onSelect={(id) => {
          setUniversityId(id);
          setDepartmentId(null);
        }}
      />

      {universityId && (
        <>
          <Text style={styles.label}>Bölüm</Text>
          <OptionList options={departments} selectedId={departmentId} onSelect={setDepartmentId} />
        </>
      )}

      <Text style={styles.label}>Ad</Text>
      <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} />
      <Text style={styles.label}>Soyad</Text>
      <TextInput style={styles.input} value={lastName} onChangeText={setLastName} />
      <Text style={styles.label}>E-posta</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Text style={styles.label}>Öğrenci numarası</Text>
      <TextInput style={styles.input} value={studentNumber} onChangeText={setStudentNumber} autoCapitalize="none" />
      <Text style={styles.label}>Şifre (en az 8 karakter, harf ve rakam)</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={[styles.button, submitting && styles.buttonDisabled]} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Kayıt ol</Text>}
      </Pressable>

      <Link href="/login" style={styles.footer}>
        Zaten hesabın var mı? Giriş yap
      </Link>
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
  footer: { marginTop: 16, alignSelf: 'center' },
});
