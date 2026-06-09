import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, Image, Alert } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useCartStore } from '../src/store/cartStore';
import { useAuthStore } from '../src/store/authStore';
import { apiRequest } from '../src/lib/api';
import { Button } from '../src/components/Button';
import { useTheme } from '../src/hooks/useTheme';
import { colors, spacing, radius, typography } from '../src/constants/theme';
import { Order } from '../src/types';

export default function CheckoutScreen() {
  const { items, getTotal, clearCart } = useCartStore();
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const router = useRouter();

  const handlePlaceOrder = async () => {
    if (!token) { router.push('/(auth)/login'); return; }
    setLoading(true);
    try {
      const order = await apiRequest<Order>('/orders', {
        method: 'POST',
        token,
        body: {
          items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
        },
      });
      clearCart();
      router.replace({ pathname: '/order-confirmation', params: { orderId: order.id } });
    } catch (e: unknown) {
      Alert.alert('Order Failed', (e as Error).message || 'Could not place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Checkout', headerBackTitle: 'Cart' }} />
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Order Summary</Text>

          <View style={[styles.itemsList, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {items.map((item) => (
              <View key={item.product.id} style={[styles.itemRow, { borderBottomColor: theme.border }]}>
                <View style={[styles.thumb, { backgroundColor: theme.surfaceAlt }]}>
                  {item.product.image_url ? (
                    <Image source={{ uri: item.product.image_url }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  ) : (
                    <Text>📦</Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={1}>{item.product.name}</Text>
                  <Text style={{ color: theme.textSecondary, fontSize: 13 }}>x{item.quantity} × ${item.product.price.toFixed(2)}</Text>
                </View>
                <Text style={{ color: theme.text, fontWeight: '600' }}>${(item.product.price * item.quantity).toFixed(2)}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.totalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.totalRow}><Text style={{ color: theme.textSecondary }}>Subtotal</Text><Text style={{ color: theme.text, fontWeight: '600' }}>${getTotal().toFixed(2)}</Text></View>
            <View style={styles.totalRow}><Text style={{ color: theme.textSecondary }}>Shipping</Text><Text style={{ color: colors.success, fontWeight: '600' }}>Free</Text></View>
            <View style={[styles.totalRow, styles.finalTotal, { borderTopColor: theme.border }]}>
              <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>${getTotal().toFixed(2)}</Text>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          <Button title={`Place Order — $${getTotal().toFixed(2)}`} onPress={handlePlaceOrder} loading={loading} fullWidth />
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 100 },
  sectionTitle: { ...typography.h3, marginBottom: spacing.md },
  itemsList: { borderRadius: radius.lg, borderWidth: 1, marginBottom: spacing.md, overflow: 'hidden' },
  itemRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, gap: spacing.sm },
  thumb: { width: 48, height: 48, borderRadius: radius.sm, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  itemName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  totalCard: { borderRadius: radius.lg, borderWidth: 1, padding: spacing.md, gap: spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  finalTotal: { borderTopWidth: 1, paddingTop: spacing.sm, marginTop: spacing.xs },
  totalLabel: { ...typography.h3 },
  totalValue: { ...typography.h2 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.lg, paddingBottom: spacing.xl, borderTopWidth: 1 },
});
