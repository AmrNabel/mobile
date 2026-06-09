import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView,
  RefreshControl, ActivityIndicator, Image
} from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';
import { apiRequest } from '../../src/lib/api';
import { Order, OrderStatus } from '../../src/types';
import { useTheme } from '../../src/hooks/useTheme';
import { colors, spacing, radius, typography } from '../../src/constants/theme';

const STATUS_COLORS: Record<OrderStatus, { bg: string; text: string }> = {
  pending: { bg: '#FEF3C7', text: '#D97706' },
  processing: { bg: '#DBEAFE', text: '#2563EB' },
  shipped: { bg: '#EDE9FE', text: '#7C3AED' },
  delivered: { bg: '#D1FAE5', text: '#059669' },
  cancelled: { bg: '#FEE2E2', text: '#DC2626' },
};

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { user, token } = useAuthStore();
  const { theme } = useTheme();
  const router = useRouter();

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (!token) { router.replace('/(auth)/login'); return; }
    if (!isRefresh) setLoading(true);
    try {
      const data = await apiRequest<Order[]>('/orders/my', { token });
      setOrders(data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, router]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const renderOrder = ({ item }: { item: Order }) => {
    const isExpanded = expandedId === item.id;
    const statusColor = STATUS_COLORS[item.status];

    return (
      <TouchableOpacity
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
        style={[styles.orderCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        activeOpacity={0.8}
      >
        <View style={styles.orderHeader}>
          <View>
            <Text style={[styles.orderId, { color: theme.textMuted }]}>#{item.id.slice(0, 8).toUpperCase()}</Text>
            <Text style={[styles.orderDate, { color: theme.textSecondary }]}>
              {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6 }}>
            <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
              <Text style={[styles.statusText, { color: statusColor.text }]}>{item.status}</Text>
            </View>
            <Text style={[styles.orderTotal, { color: theme.text }]}>${item.total_amount.toFixed(2)}</Text>
          </View>
        </View>

        {isExpanded && item.order_items && (
          <View style={[styles.itemsList, { borderTopColor: theme.border }]}>
            {item.order_items.map((oi) => (
              <View key={oi.id} style={styles.orderItemRow}>
                <View style={[styles.productThumb, { backgroundColor: theme.surfaceAlt }]}>
                  {oi.products?.image_url ? (
                    <Image source={{ uri: oi.products.image_url }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  ) : (
                    <Text style={{ fontSize: 16 }}>📦</Text>
                  )}
                </View>
                <Text style={[styles.productName, { color: theme.text }]} numberOfLines={1}>{oi.products?.name ?? 'Product'}</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 13 }}>x{oi.quantity}</Text>
                <Text style={[styles.itemTotal, { color: colors.primary }]}>${(oi.unit_price * oi.quantity).toFixed(2)}</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={[styles.expandHint, { color: theme.textMuted }]}>
          {isExpanded ? '▲ Hide details' : '▼ View details'}
        </Text>
      </TouchableOpacity>
    );
  };

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 48 }}>🔒</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Sign in to view orders</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Orders</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 64 }}>📦</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No orders yet</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>Your orders will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrders(true); }} tintColor={colors.primary} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  headerTitle: { ...typography.h2 },
  list: { padding: spacing.lg, gap: spacing.sm },
  orderCard: { borderRadius: radius.lg, borderWidth: 1, padding: spacing.md, marginBottom: spacing.sm },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderId: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  orderDate: { fontSize: 12, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  orderTotal: { fontSize: 16, fontWeight: '700' },
  itemsList: { marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, gap: 8 },
  orderItemRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  productThumb: { width: 36, height: 36, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  productName: { flex: 1, fontSize: 13, fontWeight: '500' },
  itemTotal: { fontSize: 13, fontWeight: '600' },
  expandHint: { fontSize: 11, textAlign: 'center', marginTop: spacing.sm },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyTitle: { ...typography.h3, marginTop: spacing.md },
  emptySubtitle: { ...typography.body, textAlign: 'center' },
});
