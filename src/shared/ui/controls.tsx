import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'danger' | 'secondary';
}

export function Button({ label, onPress, disabled, variant = 'primary' }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, styles[variant], disabled && styles.disabled]}>
      {disabled ? <ActivityIndicator color="#fff" /> : <Text style={styles[`${variant}Text`]}>{label}</Text>}
    </Pressable>
  );
}

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 8, paddingVertical: 12, paddingHorizontal: 14, alignItems: 'center', marginTop: 8 },
  primary: { backgroundColor: '#2563eb' },
  danger: { backgroundColor: '#b91c1c' },
  secondary: { backgroundColor: '#e4e4e7' },
  primaryText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  dangerText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  secondaryText: { color: '#18181b', fontSize: 15, fontWeight: '600' },
  disabled: { opacity: 0.6 },
  chip: { borderWidth: 1, borderColor: '#d4d4d8', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#fff' },
  chipSelected: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  chipText: { color: '#3f3f46', fontSize: 14 },
  chipTextSelected: { color: '#1d4ed8', fontWeight: '600' },
});
