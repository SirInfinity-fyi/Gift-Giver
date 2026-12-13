// Gift card from the prototype: rounded photo, bookmark button in the corner,
// optional note label on the photo, then name and "$price · details".
// Author: Thanh Huynh
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/gg-ui';
import { colors, radius, spacing } from '@/components/gift-theme';
import { formatPrice, type WishlistItem } from '@/lib/wishlist';

type Props = {
  item: WishlistItem;
  /** true = filled bookmark (on my wishlist), false = outline (tap to save) */
  saved: boolean;
  onBookmark: () => void;
  /** taller or shorter photo, for the staggered grid */
  tall?: boolean;
  /** show the friend's note as a label on the photo */
  showNoteLabel?: boolean;
  bookmarkLabel: string;
};

export function GiftCard({ item, saved, onBookmark, tall, showNoteLabel, bookmarkLabel }: Props) {
  const details = [item.store, item.category !== 'Other' ? item.category : null].filter(Boolean).join(' / ');

  return (
    <View style={styles.card}>
      <Pressable
        style={[styles.imageWrap, { aspectRatio: tall ? 0.8 : 0.98 }]}
        onPress={() => item.product_url && Linking.openURL(item.product_url)}
        disabled={!item.product_url}
        accessibilityLabel={item.product_url ? `Open ${item.name} in the store` : item.name}
      >
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Icon name="gift" size={40} color="#C9B8A6" />
          </View>
        )}

        {showNoteLabel && item.note ? (
          <View style={styles.noteLabel}>
            <Text style={styles.noteText} numberOfLines={1}>{item.note}</Text>
          </View>
        ) : null}

        <Pressable
          style={[styles.bookmark, saved ? styles.bookmarkSaved : styles.bookmarkOpen]}
          onPress={onBookmark}
          accessibilityRole="button"
          accessibilityLabel={bookmarkLabel}
          hitSlop={8}
        >
          <Icon name={saved ? 'bookmarkSaved' : 'bookmark'} size={18} color={saved ? '#FFFFFF' : colors.text} />
        </Pressable>
      </Pressable>

      <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
      <Text style={styles.priceRow} numberOfLines={1}>
        <Text style={styles.price}>{formatPrice(item.price)}</Text>
        {details ? <Text style={styles.details}>  ·  {details}</Text> : null}
      </Text>
      {!showNoteLabel && item.note ? (
        <Text style={styles.ownNote} numberOfLines={1}>“{item.note}”</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  imageWrap: {
    width: '100%',
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.imageBg,
  },
  placeholder: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  noteLabel: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    alignSelf: 'flex-start',
    flexDirection: 'row',
  },
  noteText: {
    backgroundColor: '#FFFFFF',
    color: colors.text,
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  bookmark: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmarkSaved: { backgroundColor: colors.primary },
  bookmarkOpen: { backgroundColor: '#FFFFFF' },
  name: { marginTop: spacing.sm, fontSize: 14, fontWeight: '600', color: colors.text },
  priceRow: { marginTop: 2 },
  price: { fontSize: 13, color: colors.price },
  details: { fontSize: 11, color: colors.muted },
  ownNote: { fontSize: 11, color: colors.muted, fontStyle: 'italic', marginTop: 2 },
});
