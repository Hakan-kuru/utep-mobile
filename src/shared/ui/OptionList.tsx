import { Pressable, StyleSheet, Text, View } from 'react-native';

export interface Option {
  id: string;
  label: string;
}

interface OptionListProps {
  options: Option[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

// Simple tappable list used for university / department pickers.
export function OptionList({ options, selectedId, onSelect }: OptionListProps) {
  return (
    <View style={styles.list}>
      {options.map((option) => {
        const selected = option.id === selectedId;
        return (
          <Pressable
            key={option.id}
            onPress={() => onSelect(option.id)}
            style={[styles.item, selected && styles.itemSelected]}>
            <Text style={[styles.label, selected && styles.labelSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  item: {
    borderWidth: 1,
    borderColor: '#d4d4d8',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  itemSelected: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  label: { fontSize: 15, color: '#18181b' },
  labelSelected: { color: '#1d4ed8', fontWeight: '600' },
});
