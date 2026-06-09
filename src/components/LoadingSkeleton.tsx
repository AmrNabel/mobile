import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface SkeletonProps {
  style?: ViewStyle;
  width?: number | string;
  height?: number;
  borderRadius?: number;
}

export function Skeleton({ style, width, height = 16, borderRadius = 8 }: SkeletonProps) {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ backgroundColor: theme.border, height, borderRadius, width: width as number }, style, { opacity }]}
    />
  );
}

export function ProductCardSkeleton() {
  const { theme } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface }]}>
      <Skeleton style={{ width: '100%', aspectRatio: 1, borderRadius: 0 }} height={undefined} />
      <View style={{ padding: 8 }}>
        <Skeleton height={14} style={{ marginBottom: 6 }} />
        <Skeleton height={14} width="60%" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, overflow: 'hidden', flex: 1, margin: 4 },
});
