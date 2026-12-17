// Shared pieces from the prototype: icons, the GiftGiver header,
// the bottom tab bar, avatars, and the screen wrapper.
// Author: Thanh Huynh
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import type { SFSymbol } from 'sf-symbols-typescript';
import { router, type Href } from 'expo-router';
import { notify } from '@/components/confirm';
import { colors, radius, spacing } from '@/components/gift-theme';
import { supabase } from '@/lib/supabase';

// iOS uses SF Symbols; Android and web use Material Symbols.
const ICONS = {
  gift: { ios: 'gift', md: 'redeem' },
  heart: { ios: 'heart', md: 'favorite' },
  chat: { ios: 'bubble.left', md: 'chat_bubble' },
  home: { ios: 'house', md: 'home' },
  explore: { ios: 'safari', md: 'explore' },
  plus: { ios: 'plus', md: 'add' },
  bookmark: { ios: 'bookmark', md: 'bookmark' },
  bookmarkSaved: { ios: 'bookmark.fill', md: 'bookmark_added' },
  search: { ios: 'magnifyingglass', md: 'search' },
  eye: { ios: 'eye', md: 'visibility' },
  eyeOff: { ios: 'eye.slash', md: 'visibility_off' },
  lock: { ios: 'lock', md: 'lock' },
  back: { ios: 'arrow.left', md: 'arrow_back' },
  close: { ios: 'xmark', md: 'close' },
  settings: { ios: 'gearshape', md: 'settings' },
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = colors.text }: { name: IconName; size?: number; color?: string }) {
  const icon = ICONS[name];
  return (
    <SymbolView
      name={{ ios: icon.ios as SFSymbol, android: icon.md, web: icon.md }}
      size={size}
      tintColor={color}
    />
  );
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const letter = name.trim().charAt(0).toUpperCase() || '?';
  const bg = colors.avatars[letter.charCodeAt(0) % colors.avatars.length];
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{letter}</Text>
    </View>
  );
}

// "🎁 GiftGiver •" with the heart and chat icons on the right.
export function AppHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.logoRow}>
        <Icon name="gift" size={24} color={colors.primary} />
        <Text style={styles.logo}>GiftGiver</Text>
        <View style={styles.logoDot} />
      </View>
      <View style={styles.headerIcons}>
        <Icon name="heart" size={24} />
        <View>
          <Icon name="chat" size={24} />
          <View style={styles.chatDot} />
        </View>
      </View>
    </View>
  );
}

type Tab = 'discover' | 'explore' | 'saved' | 'you';

const TABS: { key: Tab; label: string; icon: IconName; href: Href | null }[] = [
  // Discover and Explore aren't built yet, so they show a message for now.
  { key: 'discover', label: 'Discover', icon: 'home', href: null },
  { key: 'explore', label: 'Explore', icon: 'explore', href: null },
  { key: 'saved', label: 'Saved', icon: 'bookmark', href: '/wishlist' },
  { key: 'you', label: 'You', icon: 'home', href: '/friends' },
];

// First letter of the signed-in user's name (or email) for the "You" tab.
function useUserInitial() {
  const [initial, setInitial] = useState('');
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      const name = (user?.user_metadata?.full_name as string | undefined) || user?.email || '';
      setInitial(name.trim().charAt(0).toUpperCase());
    });
  }, []);
  return initial;
}

export function BottomNav({ active }: { active: Tab }) {
  const initial = useUserInitial();
  const go = (tab: (typeof TABS)[number]) => {
    if (!tab.href) notify('Coming soon', `${tab.label} is still being built.`);
    else if (tab.key !== active) router.replace(tab.href);
  };
  const renderTab = (tab: (typeof TABS)[number]) => {
    const isActive = tab.key === active;
    const color = isActive ? colors.primary : colors.muted;
    return (
      <Pressable key={tab.key} style={styles.tab} onPress={() => go(tab)} accessibilityRole="tab"
        accessibilityState={{ selected: isActive }} accessibilityLabel={tab.label}>
        {tab.key === 'you' ? (
          <View style={[styles.youCircle, isActive && { borderColor: colors.primary }]}>
            <Text style={styles.youText}>{initial}</Text>
          </View>
        ) : (
          <Icon name={tab.icon} size={22} color={color} />
        )}
        <Text style={[styles.tabLabel, { color }]}>{tab.label}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.navWrap}>
      <View style={styles.nav}>
        {TABS.slice(0, 2).map(renderTab)}
        {/* The + button opens the AI gift search, which isn't built yet. */}
        <Pressable
          style={styles.tab}
          onPress={() => notify('Coming soon', 'The AI gift search is still being built.')}
          accessibilityRole="button"
          accessibilityLabel="New gift search"
        >
          <View style={styles.plus}>
            <Icon name="plus" size={22} color={colors.primary} />
          </View>
        </Pressable>
        {TABS.slice(2).map(renderTab)}
      </View>
    </SafeAreaView>
  );
}

// Page wrapper: header on top, bottom tab bar, warm background.
export function Screen({ children, tab }: { children: ReactNode; tab: Tab }) {
  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.top}>
        <AppHeader />
      </SafeAreaView>
      <View style={styles.body}>{children}</View>
      <BottomNav active={tab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  top: { backgroundColor: colors.background },
  body: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logo: { fontSize: 24, color: colors.text, fontWeight: '400' },
  logoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginLeft: 2 },
  headerIcons: { flexDirection: 'row', gap: spacing.lg },
  chatDot: {
    position: 'absolute',
    top: 0,
    right: -1,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.text, fontWeight: '500' },
  navWrap: { backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.divider },
  nav: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.sm, paddingBottom: spacing.xs },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  tabLabel: { fontSize: 11 },
  plus: {
    width: 44,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  youCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E3EADF',
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  youText: { fontSize: 11, color: colors.text, fontWeight: '600' },
});