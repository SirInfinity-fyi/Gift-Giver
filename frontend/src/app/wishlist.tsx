// Saved tab: the signed-in user's own wishlist (UC #10 Manage Wishlist)
// Author: Thanh Huynh
import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CategoryChips, type CategoryFilter } from '@/components/category-chips';
import { GiftCard } from '@/components/gift-card';
import { Icon, Screen } from '@/components/gg-ui';
import { Masonry } from '@/components/masonry';
import { EmptyView, ErrorView, LoadingView } from '@/components/status-view';
import { confirmAction, notify } from '@/components/confirm';
import { colors, radius, spacing } from '@/components/gift-theme';
import {
  CATEGORIES,
  addToWishlist,
  getMyVisibility,
  getMyWishlist,
  removeFromWishlist,
  setMyVisibility,
  type Category,
  type Visibility,
  type WishlistItem,
} from '@/lib/wishlist';

export default function WishlistScreen() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [visibility, setVisibility] = useState<Visibility>('friends');
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [list, vis] = await Promise.all([getMyWishlist(), getMyVisibility()]);
      setItems(list);
      setVisibility(vis);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Reload every time the tab opens, so gifts saved on other screens show up.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const visibleItems = useMemo(
    () => (filter === 'All' ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  );

  async function toggleVisibility() {
    const next: Visibility = visibility === 'friends' ? 'private' : 'friends';
    const ok = await confirmAction(
      next === 'private' ? 'Make wishlist private?' : 'Share with friends?',
      next === 'private'
        ? 'Your friends will see "Unavailable" instead of your wishlist.'
        : 'Your friends will be able to see your wishlist.',
      next === 'private' ? 'Make private' : 'Share',
    );
    if (!ok) return;
    setVisibility(next);
    try {
      await setMyVisibility(next);
    } catch (e) {
      setVisibility(visibility);
      notify('Something went wrong', (e as Error).message);
    }
  }

  async function handleRemove(item: WishlistItem) {
    const ok = await confirmAction('Remove gift?', `Remove "${item.name}" from your wishlist?`, 'Remove');
    if (!ok) return;
    const before = items;
    setItems(items.filter((i) => i.id !== item.id));
    try {
      await removeFromWishlist(item.id);
    } catch (e) {
      setItems(before);
      notify('Something went wrong', (e as Error).message);
    }
  }

  let content;
  if (loading) content = <LoadingView />;
  else if (error) content = <ErrorView message={error} onRetry={() => { setLoading(true); load(); }} />;
  else
    content = (
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      >
        <Text style={styles.title}>Saved</Text>
        <Text style={styles.subtitle}>My wishlist · Gifts I'd love to receive.</Text>

        <CategoryChips value={filter} onChange={setFilter} />

        <View style={styles.countRow}>
          <Text style={styles.count}>
            {visibleItems.length} saved gift{visibleItems.length === 1 ? '' : 's'}
          </Text>
          <Pressable onPress={toggleVisibility} style={styles.visibility} accessibilityRole="button">
            <Icon name={visibility === 'friends' ? 'eye' : 'lock'} size={13} color={colors.muted} />
            <Text style={styles.count}>{visibility === 'friends' ? 'Shared with friends' : 'Private'}</Text>
          </Pressable>
        </View>

        <Pressable style={styles.addButton} onPress={() => setShowForm(!showForm)} accessibilityRole="button">
          <Icon name={showForm ? 'close' : 'plus'} size={16} color={colors.primary} />
          <Text style={styles.addText}>{showForm ? 'Close' : 'Add a gift'}</Text>
        </Pressable>

        {showForm ? (
          <AddGiftForm
            onSaved={(name) => {
              setShowForm(false);
              load();
              notify('Saved', `"${name}" was added to your wishlist.`);
            }}
          />
        ) : null}

        {visibleItems.length === 0 ? (
          <EmptyView
            title={filter === 'All' ? 'No saved gifts yet' : `No ${filter.toLowerCase()} gifts saved`}
            subtitle="Tap the bookmark on any gift to keep it here."
          />
        ) : (
          <Masonry
            items={visibleItems}
            keyOf={(i) => i.id}
            renderItem={(item, tall) => (
              <GiftCard
                item={item}
                tall={tall}
                saved
                bookmarkLabel={`Remove ${item.name} from your wishlist`}
                onBookmark={() => handleRemove(item)}
              />
            )}
          />
        )}
      </ScrollView>
    );

  return <Screen tab="saved">{content}</Screen>;
}

// Small form for adding a gift by hand (until product search is built).
function AddGiftForm({ onSaved }: { onSaved: (name: string) => void }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [store, setStore] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<Category>('Other');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function save() {
    setMessage(null);
    if (!name.trim()) return setMessage('Please enter the gift name.');
    const parsedPrice = price.trim() ? Number(price) : null;
    if (parsedPrice != null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      return setMessage('Price must be a number, like 24.99.');
    }

    setSaving(true);
    try {
      const result = await addToWishlist({ name, price: parsedPrice, store, note, category });
      if (result === 'already_saved') setMessage('This gift is already on your wishlist.');
      else onSaved(name.trim());
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <TextInput style={styles.input} placeholder="Gift name" placeholderTextColor={colors.muted} value={name} onChangeText={setName} />
      <View style={styles.formRow}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Price"
          placeholderTextColor={colors.muted}
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
        />
        <TextInput style={[styles.input, { flex: 2 }]} placeholder="Store" placeholderTextColor={colors.muted} value={store} onChangeText={setStore} />
      </View>
      <TextInput
        style={styles.input}
        placeholder="Note for friends, like “For my morning ritual”"
        placeholderTextColor={colors.muted}
        value={note}
        onChangeText={setNote}
        maxLength={200}
      />
      <View style={styles.formRow}>
        {CATEGORIES.map((c) => (
          <Pressable key={c} onPress={() => setCategory(c)} style={[styles.smallChip, category === c && styles.smallChipActive]}>
            <Text style={[styles.smallChipText, category === c && styles.smallChipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      {message ? <Text style={styles.formMessage}>{message}</Text> : null}
      <Pressable style={[styles.saveButton, saving && { opacity: 0.6 }]} onPress={save} disabled={saving}>
        <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save to wishlist'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  title: { fontSize: 32, fontWeight: '700', color: colors.text, marginTop: spacing.md },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: spacing.sm },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  count: { fontSize: 12, color: colors.muted },
  visibility: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  addText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  form: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  formRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  input: {
    backgroundColor: colors.field,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.text,
  },
  smallChip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  smallChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  smallChipText: { fontSize: 12, color: colors.text },
  smallChipTextActive: { color: '#fff' },
  formMessage: { color: colors.danger, fontSize: 13 },
  saveButton: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '600' },
});
