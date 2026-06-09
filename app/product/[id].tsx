import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { apiRequest } from '../../src/lib/api';
import { Product } from '../../src/types';
import { useCartStore } from '../../src/store/cartStore';
import { Button } from '../../src/components/Button';
import { useTheme } from '../../src/hooks/useTheme';
import { colors, spacing, radius, typography } from '../../src/constants/theme';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { theme } = useTheme();
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();

  useEffect(() => {
    apiRequest<Product>(`/products/${id}`)
      .then(setProduct)
      .catch(() => router.back())
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={colors.primary} size="large" style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  if (!product) return null;

  return (
    <>
      <Stack.Screen options={{ title: product.name, headerBackTitle: 'Back' }} />
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={[styles.imageContainer, { backgroundColor: theme.surface }]}>
            {product.image_url ? (
              <Image source={{ uri: product.image_url }} style={styles.image} resizeMode="cover" />
            ) : (
              <Text style={{ fontSize: 64 }}>🛍️</Text>
            )}
          </View>

          <View style={styles.info}>
            {product.categories && (
              <View style={[styles.categoryBadge, { backgroundColor: colors.primaryLight }]}>
                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '600' }}>{product.categories.name}</Text>
              </View>
            )}
            <Text style={[styles.name, { color: theme.text }]}>{product.name}</Text>
            <Text style={[styles.price, { color: colors.primary }]}>${product.price.toFixed(2)}</Text>
            {product.description && (
              <Text style={[styles.description, { color: theme.textSecondary }]}>{product.description}</Text>
            )}

            <View style={[styles.quantityRow, { borderColor: theme.border }]}>
              <Text style={[styles.quantityLabel, { color: theme.textSecondary }]}>Quantity</Text>
              <View style={styles.quantityControls}>
                <Button title="−" onPress={() => setQuantity(Math.max(1, quantity - 1))} variant="secondary" style={{ width: 44, padding: 0, paddingVertical: 10 }} />
                <Text style={[styles.quantityValue, { color: theme.text }]}>{quantity}</Text>
                <Button title="+" onPress={() => setQuantity(quantity + 1)} variant="secondary" style={{ width: 44, padding: 0, paddingVertical: 10 }} />
              </View>
            </View>

            <View style={styles.actions}>
              <Button
                title={added ? '✓ Added to Cart!' : `Add to Cart — $${(product.price * quantity).toFixed(2)}`}
                onPress={handleAddToCart}
                fullWidth
                style={{ backgroundColor: added ? colors.success : colors.primary }}
              />
              {added && (
                <Button title="View Cart" onPress={() => router.push('/(tabs)/cart')} variant="secondary" fullWidth style={{ marginTop: spacing.sm }} />
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  imageContainer: { width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  info: { padding: spacing.lg },
  categoryBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.full, marginBottom: spacing.sm },
  name: { ...typography.h2, marginBottom: 8 },
  price: { fontSize: 28, fontWeight: '700', marginBottom: spacing.md },
  description: { ...typography.body, lineHeight: 24, marginBottom: spacing.lg },
  quantityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderTopWidth: 1, borderBottomWidth: 1, marginBottom: spacing.lg },
  quantityLabel: { ...typography.body, fontWeight: '500' },
  quantityControls: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  quantityValue: { fontSize: 20, fontWeight: '700', minWidth: 30, textAlign: 'center' },
  actions: { gap: spacing.sm },
});
