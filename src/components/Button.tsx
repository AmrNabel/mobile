import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { colors, radius, typography } from '../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export function Button({ title, onPress, variant = 'primary', loading, disabled, style, fullWidth = false }: ButtonProps) {
  const { isDark, theme } = useTheme();

  const styles = StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      paddingHorizontal: 24,
      borderRadius: radius.md,
      width: fullWidth ? '100%' : undefined,
      opacity: disabled || loading ? 0.6 : 1,
    },
    primary: { backgroundColor: colors.primary },
    secondary: { backgroundColor: isDark ? theme.surfaceAlt : theme.surface, borderWidth: 1.5, borderColor: colors.primary },
    ghost: { backgroundColor: 'transparent' },
    danger: { backgroundColor: colors.error },
    text: {
      ...typography.button,
      marginLeft: loading ? 8 : 0,
    },
    primaryText: { color: '#FFFFFF' },
    secondaryText: { color: colors.primary },
    ghostText: { color: colors.primary },
    dangerText: { color: '#FFFFFF' },
  });

  const containerStyle = [styles.base, styles[variant], style];
  const textStyle = [styles.text, styles[`${variant}Text` as keyof typeof styles]];

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || loading} style={containerStyle} activeOpacity={0.8}>
      {loading && <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? '#fff' : colors.primary} size="small" />}
      <Text style={textStyle}>{title}</Text>
    </TouchableOpacity>
  );
}
