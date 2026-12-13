// A friend's wishlist (UC #9 + UC #10)
// Author: Thanh Huynh
//
// Opened from "View wishlist" on the Friendlist. Shows the friend's gifts
// and lets the user bookmark any of them to their own wishlist.
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { CategoryChips, type CategoryFilter } from '@/components/category-chips';
import { GiftCard } from '@/components/gift-card';
import { Avatar, Icon, Screen } from '@/components/gg-ui';
import { Masonry } from '@/components/masonry';
import { EmptyView, ErrorView, LoadingView } from '@/components/status-view';
import { notify } from '@/components/confirm';
import { colors, radius, spacing } from '@/components/gift-theme';
import { addToWishlist, canViewWishlist, getWishlistFor, type WishlistItem } from '@/lib/wishlist';

export default function FriendWishlistScreen() {
  const { id, name, username } = useLocalSearchParams<{ id: string; name?: string; username?: string }>();
  const friendName = name || 'Friend';
  const firstName = friendName.split(' ')[0];

  const [items, setItems] = useState<WishlistItem[]>([]);
  const [allowed, setAllowed] = useState(true);
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const ok = await canViewWishlist(id);
      setAllowed(ok);
      setItems(ok ? await getWishlistFor(id) : []);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const visibleItems = useMemo(
    () => (filter === 'All' ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  );

  async function saveToMine(item: WishlistItem) {
    if (savedIds.has(item.id)) return;
    try {
      const result = await addToWishlist({
        name: item.name,
        price: item.price,
        category: item.category,
        store: item.store,
        image_url: item.image_url,
        product_url: item.product_url,
      });
      setSavedIds((prev) => new Set(prev).add(item.id));
      notify(
        result === 'added' ? 'Saved' : 'Already saved',
        result === 'added'
          ? `"${item.name}" was added to your wishlist.`
          : `"${item.name}" is already on your wishlist.`,
      );
    } catch (e) {
      notify('Something went wrong', (e as Error).message);
    }
  }

  const header = (
    <View>
      <Pressable
        style={styles.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/friends'))}
        accessibilityRole="button"
        hitSlop={8}
      >
        <Icon name="back" size={20} />
        <Text style={styles.backText}>Friendlist</Text>
      </Pressable>

      <View style={styles.person}>
        <Avatar name={friendName} size={52} />
        <View style={{ flex: 1 }}>
          <Text style={styles.personName}>{friendName}</Text>
          {username ? <Text style={styles.username}>@{username}</Text> : null}
        </View>
        <Pressable
          style={styles.chatButton}
          onPress={() => notify('Coming soon', 'Chat with friends is still being built.')}
          accessibilityRole="button"
          accessibilityLabel={`Message ${friendName}`}
        >
          <Icon name="chat" size={18} />
        </Pressable>
      </View>

      <Text style={styles.title}>{firstName}'s wishlist</Text>
    </View>
  );

  let content;
  if (loading) content = <LoadingView />;
  else if (error) content = <ErrorView message={error} onRetry={() => { setLoading(true); load(); }} />;
  else
    content = (
      <ScrollView contentContainerStyle={styles.content}>
        {header}
        {!allowed ? (
          <EmptyView
            title="This wishlist is unavailable"
            subtitle={`${firstName} keeps their wishlist private, or you aren't friends yet.`}
          />
        ) : (
          <>
            <Text style={styles.subtitle}>
              {items.length} wish{items.length === 1 ? '' : 'es'} · Shared with friends
            </Text>
            <CategoryChips value={filter} onChange={setFilter} />
            {visibleItems.length === 0 ? (
              <EmptyView title={`${firstName} hasn't saved any gifts here yet.`} />
            ) : (
              <Masonry
                items={visibleItems}
                keyOf={(i) => i.id}
                renderItem={(item, tall) => (
                  <GiftCard
                    item={item}
                    tall={tall}
                    showNoteLabel
                    saved={savedIds.has(item.id)}
                    bookmarkLabel={`Save ${item.name} to your wishlist`}
                    onBookmark={() => saveToMine(item)}
                  />
                )}
              />
            )}
          </>
        )}
      </ScrollView>
    );

  return <Screen tab="you">{content}</Screen>;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  backText: { fontSize: 14, color: colors.text, fontWeight: '500' },
  person: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  personName: { fontSize: 16, fontWeight: '600', color: colors.text },
  username: { fontSize: 13, color: colors.muted, marginTop: 2 },
  chatButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 30, fontWeight: '700', color: colors.text, marginTop: spacing.lg },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: spacing.xs },
});
