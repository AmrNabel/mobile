import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image, StyleSheet, SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '../../src/store/cartStore';
import { Button } from '../../src/components/Button';
import { useTheme } from '../../src/hooks/useTheme';
import { colors, spacing, radius, typography } from '../../src/constants/theme';
import { CartItem } from '../../src/types';

export default function CartScreen() {
  const { items, removeItem, updateQuantity, getTotal } = useCartStore();
  const { theme } = useTheme();
  const router = useRouter();

  const renderItem = ({ item }: { item: CartItem }) => (
    <View style={[styles.cartItem, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.imageContainer, { backgroundColor: theme.surfaceAlt }]}>
        {item.product.image_url ? (
          <Image source={{ uri: item.product.image_url }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={{ fontSize: 28 }}>📦</Text>
        )}
      </View>
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={2}>{item.product.name}</Text>
        <Text style={[styles.itemPrice, { color: colors.primary }]}>${item.product.price.toFixed(2)}</Text>
        <View style={styles.quantityRow}>
          <TouchableOpacity
            onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
            style={[styles.qtyButton, { backgroundColor: theme.surfaceAlt }]}
          >
            <Text style={[styles.qtyButtonText, { color: theme.text }]}>−</Text>
          </TouchableOpacity>
          <Text style={[styles.qtyValue, { color: theme.text }]}>{item.quantity}</Text>
          <TouchableOpacity
            onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
            style={[styles.qtyButton, { backgroundColor: theme.surfaceAlt }]}
          >
            <Text style={[styles.qtyButtonText, { color: theme.text }]}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => removeItem(item.product.id)} style={styles.removeButton}>
            <Text style={{ color: colors.error, fontSize: 13, fontWeight: '500' }}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={[styles.lineTotal, { color: theme.text }]}>${(item.product.price * item.quantity).toFixed(2)}</Text>
    </View>
  );

  if (items.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Cart</Text>
        </View>
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 64 }}>🛒</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Your cart is empty</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>Add items from the shop to get started</Text>
          <Button title="Browse Products" onPress={() => router.push('/(tabs)')} style={{ marginTop: spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Cart</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>{items.length} item{items.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.product.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      <View style={[styles.footer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Subtotal</Text>
          <Text style={[styles.totalValue, { color: theme.text }]}>${getTotal().toFixed(2)}</Text>
        </View>
        <Button title={`Checkout — $${getTotal().toFixed(2)}`} onPress={() => router.push('/checkout')} fullWidth />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  headerTitle: { ...typography.h2 },
  headerSubtitle: { ...typography.bodySmall, marginTop: 2 },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  cartItem: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: radius.lg, borderWidth: 1,
    padding: spacing.sm, marginBottom: spacing.sm, gap: spacing.sm,
  },
  imageContainer: { width: 72, height: 72, borderRadius: radius.md, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  image: { width: '100%', height: '100%' },
  itemInfo: { flex: 1 },
  itemName: { ...typography.bodySmall, fontWeight: '600', marginBottom: 4 },
  itemPrice: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyButton: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  qtyButtonText: { fontSize: 16, fontWeight: '600' },
  qtyValue: { fontSize: 15, fontWeight: '600', minWidth: 20, textAlign: 'center' },
  removeButton: { marginLeft: 4 },
  lineTotal: { fontSize: 15, fontWeight: '700', flexShrink: 0 },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: spacing.lg, borderTopWidth: 1,
    paddingBottom: spacing.xl,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  totalLabel: { ...typography.body },
  totalValue: { ...typography.h3 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: spacing.xl },
  emptyTitle: { ...typography.h3, marginTop: spacing.md },
  emptySubtitle: { ...typography.body, textAlign: 'center' },
});
