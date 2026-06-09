import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Button } from '../src/components/Button';
import { useTheme } from '../src/hooks/useTheme';
import { colors, spacing, typography } from '../src/constants/theme';

export default function OrderConfirmationScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.content}>
          <Text style={styles.emoji}>🎉</Text>
          <Text style={[styles.title, { color: theme.text }]}>Order Placed!</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Your order has been successfully placed and is being processed.
          </Text>
          {orderId && (
            <View style={[styles.orderIdBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={{ color: theme.textSecondary, fontSize: 12 }}>Order ID</Text>
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>#{orderId.slice(0, 8).toUpperCase()}</Text>
            </View>
          )}
          <Button title="Track My Order" onPress={() => router.replace('/(tabs)/orders')} fullWidth style={{ marginTop: spacing.xl }} />
          <Button title="Continue Shopping" onPress={() => router.replace('/(tabs)')} variant="secondary" fullWidth style={{ marginTop: spacing.sm }} />
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emoji: { fontSize: 72, marginBottom: spacing.lg },
  title: { ...typography.h1, textAlign: 'center', marginBottom: spacing.sm },
  subtitle: { ...typography.body, textAlign: 'center', marginBottom: spacing.lg },
  orderIdBox: { borderRadius: 12, borderWidth: 1, padding: spacing.md, alignItems: 'center', gap: 4 },
});
