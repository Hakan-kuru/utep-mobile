import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack, router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { messageOf } from '@/shared/lib/errors';
import { Button } from '@/shared/ui/controls';
import { attendanceApi } from '../api';

// Student scans the rotating QR code shown by the club manager.
export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [message, setMessage] = useState<string | null>(null);
  const [scanning, setScanning] = useState(true);
  // Guards against the camera reporting the same code many times per second.
  const busy = useRef(false);

  async function onScanned({ data }: { data: string }) {
    if (busy.current) return;
    busy.current = true;
    setScanning(false);
    try {
      const res = await attendanceApi.scan(data);
      setMessage(res.alreadyRecorded ? 'Yoklaman zaten kayıtlı.' : 'Yoklaman alındı. Teşekkürler!');
    } catch (e) {
      setMessage(messageOf(e));
    }
  }

  function scanAgain() {
    setMessage(null);
    busy.current = false;
    setScanning(true);
  }

  if (!permission) return null;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'QR tara' }} />
        <Text style={styles.text}>QR taramak için kamera izni gerekli.</Text>
        <Button label="İzin ver" onPress={() => void requestPermission()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'QR tara' }} />
      {scanning && (
        <CameraView style={styles.camera} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={onScanned} />
      )}
      {message && (
        <View style={styles.center}>
          <Text style={styles.text}>{message}</Text>
          <Button label="Tekrar tara" variant="secondary" onPress={scanAgain} />
          <Button label="Kapat" onPress={() => router.back()} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#fff' },
  text: { fontSize: 16, color: '#18181b', textAlign: 'center' },
});
