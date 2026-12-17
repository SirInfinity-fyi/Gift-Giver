// Friendlist screen (UC #9 FriendList)
// Author: Thanh Huynh
//
// Find people, send/accept/decline requests, remove friends, and open a
// friend's wishlist when they share it ("Unavailable" when they don't).
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Avatar, Icon, Screen } from '@/components/gg-ui';
import { ErrorView, LoadingView } from '@/components/status-view';
import { confirmAction, notify } from '@/components/confirm';
import { colors, radius, spacing } from '@/components/gift-theme';
import {
  acceptFriendRequest,
  displayName,
  getFriends,
  removeFriendship,
  searchProfiles,
  sendFriendRequest,
  type Friend,
  type ProfileResult,
} from '@/lib/friends';

export default function FriendsScreen() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProfileResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [busyId, setBusyId] = useState<string | number | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setFriends(await getFriends());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Search as the user types, waiting 300 ms after the last key press.
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        setResults(await searchProfiles(query));
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const accepted = friends.filter((f) => f.status === 'accepted');
  const incoming = friends.filter((f) => f.status === 'pending' && f.incoming);
  const outgoing = friends.filter((f) => f.status === 'pending' && !f.incoming);
  const knownIds = new Set(friends.map((f) => f.friend_id));

  async function run(id: string | number, action: () => Promise<void>) {
    setBusyId(id);
    try {
      await action();
      await load();
    } catch (e) {
      notify('Something went wrong', (e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  function add(person: ProfileResult) {
    run(person.id, async () => {
      const result = await sendFriendRequest(person.id);
      notify(
        result === 'sent' ? 'Request sent' : 'Already connected',
        result === 'sent'
          ? `We sent ${displayName(person)} a friend request.`
          : `You and ${displayName(person)} already have a request or friendship.`,
      );
      setQuery('');
    });
  }

  async function remove(f: Friend, verb: 'Decline' | 'Cancel' | 'Remove') {
    const messages = {
      Decline: `Decline ${displayName(f)}'s friend request?`,
      Cancel: `Cancel your request to ${displayName(f)}?`,
      Remove: `Remove ${displayName(f)} from your friends? They won't be able to see your wishlist.`,
    };
    const ok = await confirmAction(`${verb}?`, messages[verb], verb);
    if (ok) run(f.friendship_id, () => removeFriendship(f.friendship_id));
  }

  function openWishlist(f: Friend) {
    router.push({
      pathname: '/friend-wishlist/[id]',
      params: { id: f.friend_id, name: displayName(f), username: f.username ?? '' },
    });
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
        <View style={styles.titleRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/wishlist'))}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Icon name="back" size={24} />
          </Pressable>
          <Text style={styles.title}>Friendlist</Text>
          <Pressable
            style={styles.settingsButton}
            onPress={() => router.push('/settings')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Settings"
          >
            <Icon name="settings" size={24} color={colors.muted} />
          </Pressable>
        </View>
        <Text style={styles.subtitle}>Good people. Even better gift ideas.</Text>

        <View style={styles.search}>
          <Icon name="search" size={20} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Find a friend"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {query.trim().length >= 2 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{searching ? 'Searching...' : `Results · ${results.length}`}</Text>
            {!searching && results.length === 0 ? <Text style={styles.empty}>No one found.</Text> : null}
            {results.map((p) => (
              <Row key={p.id} name={displayName(p)} username={p.username}>
                {knownIds.has(p.id) ? (
                  <Text style={styles.mutedSmall}>Added</Text>
                ) : (
                  <Pill label="Add friend" onPress={() => add(p)} disabled={busyId === p.id} />
                )}
              </Row>
            ))}
          </View>
        ) : null}

        {incoming.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Friend requests · {incoming.length}</Text>
            {incoming.map((f) => (
              <Row key={f.friendship_id} name={displayName(f)} username={f.username}>
                <Pill
                  label="Accept"
                  solid
                  onPress={() => run(f.friendship_id, () => acceptFriendRequest(f.friendship_id))}
                  disabled={busyId === f.friendship_id}
                />
                <Pill label="Decline" onPress={() => remove(f, 'Decline')} />
              </Row>
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Your friends · {accepted.length}</Text>
            <Text style={styles.sectionLabel}>Wishlists</Text>
          </View>
          {accepted.length === 0 ? (
            <Text style={styles.empty}>No friends yet. Search above to add someone.</Text>
          ) : null}
          {accepted.map((f) => (
            <Row key={f.friendship_id} name={displayName(f)} username={f.username} onLongPress={() => remove(f, 'Remove')}>
              <Pressable
                style={styles.chatButton}
                onPress={() => notify('Coming soon', 'Chat with friends is still being built.')}
                accessibilityRole="button"
                accessibilityLabel={`Message ${displayName(f)}`}
              >
                <Icon name="chat" size={18} />
              </Pressable>
              {f.wishlist_visible ? (
                <Pressable style={styles.viewWishlist} onPress={() => openWishlist(f)} accessibilityRole="button">
                  <Icon name="eye" size={16} color={colors.primary} />
                  <Text style={styles.viewWishlistText}>View wishlist</Text>
                </Pressable>
              ) : (
                <View style={styles.unavailable}>
                  <Icon name="eyeOff" size={16} color={colors.muted} />
                  <Text style={styles.unavailableText}>Unavailable</Text>
                </View>
              )}
            </Row>
          ))}
        </View>

        {outgoing.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Sent requests</Text>
            {outgoing.map((f) => (
              <Row key={f.friendship_id} name={displayName(f)} username={f.username}>
                <Text style={styles.mutedSmall}>Pending</Text>
                <Pill label="Cancel" onPress={() => remove(f, 'Cancel')} />
              </Row>
            ))}
          </View>
        ) : null}

        <View style={styles.privacyNote}>
          <Icon name="lock" size={16} color={colors.muted} />
          <Text style={styles.privacyText}>
            You'll only see wishlists friends make available. Unavailable lists stay private.
          </Text>
        </View>
      </ScrollView>
    );

  return <Screen tab="you">{content}</Screen>;
}

function Row({
  name,
  username,
  children,
  onLongPress,
}: {
  name: string;
  username: string | null;
  children: ReactNode;
  onLongPress?: () => void;
}) {
  return (
    <Pressable style={styles.row} onLongPress={onLongPress} delayLongPress={500}>
      <Avatar name={name} />
      <View style={{ flex: 1 }}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {username ? <Text style={styles.username}>@{username}</Text> : null}
      </View>
      <View style={styles.actions}>{children}</View>
    </Pressable>
  );
}

function Pill({ label, onPress, disabled, solid }: { label: string; onPress: () => void; disabled?: boolean; solid?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={[styles.pill, solid ? styles.pillSolid : styles.pillSoft, disabled && { opacity: 0.5 }]}
    >
      <Text style={[styles.pillText, solid && { color: '#FFFFFF' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  title: { fontSize: 32, fontWeight: '700', color: colors.text },
  settingsButton: { marginLeft: 'auto' },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: spacing.sm },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.field,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xl,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: colors.text },
  section: { marginTop: spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  sectionLabel: { fontSize: 12, color: colors.muted, marginBottom: spacing.xs },
  empty: { fontSize: 13, color: colors.muted, paddingVertical: spacing.md },
  mutedSmall: { fontSize: 12, color: colors.muted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  username: { fontSize: 12, color: colors.muted, marginTop: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chatButton: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewWishlist: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 38,
  },
  viewWishlistText: { color: colors.primary, fontSize: 12, fontWeight: '500' },
  unavailable: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, height: 38 },
  unavailableText: { color: colors.muted, fontSize: 12 },
  pill: { borderRadius: radius.md, paddingHorizontal: spacing.md, height: 34, justifyContent: 'center' },
  pillSoft: { backgroundColor: colors.primarySoft },
  pillSolid: { backgroundColor: colors.primary },
  pillText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  privacyNote: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.field,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xl,
  },
  privacyText: { flex: 1, fontSize: 12, color: colors.muted, lineHeight: 17 },
});