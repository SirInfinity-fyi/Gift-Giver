// Loading, error, and empty states so every screen handles them the same way.
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { NOT_SIGNED_IN } from '@/lib/wishlist';
import { colors, radius, spacing } from '@/components/gift-theme';

export function LoadingView() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  if (message === NOT_SIGNED_IN) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>{message}</Text>
        <Pressable style={styles.retry} onPress={() => router.replace('/register')} accessibilityRole="button">
          <Text style={styles.retryText}>Go to sign up</Text>
        </Pressable>
        <Pressable onPress={onRetry} accessibilityRole="button">
          <Text style={styles.link}>I'm signed in, try again</Text>
        </Pressable>
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Text style={styles.error}>{message}</Text>
      <Pressable style={styles.retry} onPress={onRetry} accessibilityRole="button">
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  );
}

export function EmptyView({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.center}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  error: { color: colors.danger, textAlign: 'center' },
  retry: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.sm },
  retryText: { color: '#fff', fontWeight: '600' },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.text, textAlign: 'center' },
  emptySubtitle: { color: colors.muted, textAlign: 'center' },
  link: { color: colors.primary, textDecorationLine: 'underline' },
});
