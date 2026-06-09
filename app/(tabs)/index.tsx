import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity, RefreshControl,
  ScrollView, StyleSheet, SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiRequest } from '../../src/lib/api';
import { Product, Category, PaginatedResponse } from '../../src/types';
import { useCartStore } from '../../src/store/cartStore';
import { ProductCard } from '../../src/components/ProductCard';
import { ProductCardSkeleton } from '../../src/components/LoadingSkeleton';
import { useTheme } from '../../src/hooks/useTheme';
import { colors, spacing, radius, typography } from '../../src/constants/theme';

export default function ShopScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { theme } = useTheme();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchProducts = useCallback(async (searchTerm = '', category = 'all', isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (searchTerm) params.set('search', searchTerm);
      if (category !== 'all') params.set('category', category);
      const data = await apiRequest<PaginatedResponse<Product>>(`/products?${params}`);
      setProducts(data.data);
      // Extract unique categories from products
      const cats = data.data.reduce<Category[]>((acc, p) => {
        if (p.categories && !acc.find(c => c.id === p.categories!.id)) {
          acc.push(p.categories!);
        }
        return acc;
      }, []);
      setCategories(cats);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (text: string) => {
    setSearch(text);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      fetchProducts(text, selectedCategory);
    }, 400);
  };

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    fetchProducts(search, slug);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProducts(search, selectedCategory, true);
  };

  const renderProduct = ({ item, index }: { item: Product; index: number }) => (
    <View style={{ flex: 1, paddingLeft: index % 2 === 0 ? 0 : spacing.sm / 2, paddingRight: index % 2 === 0 ? spacing.sm / 2 : 0 }}>
      <ProductCard
        product={item}
        onPress={() => router.push(`/product/${item.id}`)}
        onAddToCart={() => addItem(item)}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>MiniShop</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>Discover products</Text>
      </View>

      {/* Search */}
      <View style={[styles.searchBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
        <TextInput
          value={search}
          onChangeText={handleSearch}
          placeholder="Search products..."
          placeholderTextColor={theme.textMuted}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Text style={{ color: theme.textMuted, fontSize: 16 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer} contentContainerStyle={styles.categoriesContent}>
        {[{ id: 'all', name: 'All', slug: 'all' }, ...categories].map((cat) => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => handleCategorySelect(cat.slug)}
            style={[
              styles.categoryTab,
              { backgroundColor: selectedCategory === cat.slug ? colors.primary : theme.surface, borderColor: selectedCategory === cat.slug ? colors.primary : theme.border }
            ]}
            activeOpacity={0.8}
          >
            <Text style={[styles.categoryText, { color: selectedCategory === cat.slug ? '#fff' : theme.textSecondary }]}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Products grid */}
      {loading ? (
        <View style={styles.grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={{ flex: 1, maxWidth: '50%', padding: 4 }}>
              <ProductCardSkeleton />
            </View>
          ))}
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 48 }}>🛍️</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No products found</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            {search ? `No results for "${search}"` : 'No products available'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={renderProduct}
          contentContainerStyle={styles.productList}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  headerTitle: { ...typography.h2 },
  headerSubtitle: { ...typography.bodySmall, marginTop: 2 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: spacing.lg, marginBottom: spacing.sm,
    paddingHorizontal: spacing.md, paddingVertical: 10,
    borderRadius: radius.md, borderWidth: 1.5,
  },
  searchInput: { flex: 1, ...typography.body, padding: 0 },
  categoriesContainer: { marginBottom: spacing.sm },
  categoriesContent: { paddingHorizontal: spacing.lg, gap: 8 },
  categoryTab: {
    paddingHorizontal: 16, paddingVertical: 7,
    borderRadius: radius.full, borderWidth: 1.5,
  },
  categoryText: { ...typography.bodySmall, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  productList: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xl },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyTitle: { ...typography.h3 },
  emptySubtitle: { ...typography.body },
});
