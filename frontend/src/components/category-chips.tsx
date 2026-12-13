// Filter chips: All wishes / Clothes / Accessories / Home
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, radius, spacing } from '@/components/gift-theme';
import { CATEGORIES, type Category } from '@/lib/wishlist';

export type CategoryFilter = Category | 'All';

type Props = { value: CategoryFilter; onChange: (c: CategoryFilter) => void };

export function CategoryChips({ value, onChange }: Props) {
  const options: CategoryFilter[] = ['All', ...CATEGORIES];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {options.map((c) => {
        const active = c === value;
        return (
          <Pressable
            key={c}
            onPress={() => onChange(c)}
            style={[styles.chip, active && styles.chipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.text, active && styles.textActive]}>
              {c === 'All' ? 'All wishes' : c}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.md },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontSize: 13, color: colors.text, fontWeight: '500' },
  textActive: { color: '#fff', fontWeight: '600' },
});
