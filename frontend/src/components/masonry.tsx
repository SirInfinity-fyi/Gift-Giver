// Two-column staggered grid, like the Saved page in the prototype.
// Items alternate between taller and shorter photos so the columns offset.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/components/gift-theme';

export function Masonry<T>({
  items,
  keyOf,
  renderItem,
}: {
  items: T[];
  keyOf: (item: T) => string | number;
  renderItem: (item: T, tall: boolean) => ReactNode;
}) {
  const left = items.filter((_, i) => i % 2 === 0);
  const right = items.filter((_, i) => i % 2 === 1);
  return (
    <View style={styles.row}>
      <View style={styles.col}>
        {left.map((item, i) => <View key={keyOf(item)}>{renderItem(item, i % 2 === 0)}</View>)}
      </View>
      <View style={styles.col}>
        {right.map((item, i) => <View key={keyOf(item)}>{renderItem(item, i % 2 === 1)}</View>)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  col: { flex: 1 },
});
