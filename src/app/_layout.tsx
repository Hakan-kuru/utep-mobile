import { Stack } from 'expo-router/stack';

import { AuthProvider } from '@/lib/auth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerTitleAlign: 'center' }} />
    </AuthProvider>
  );
}
