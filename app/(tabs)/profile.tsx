import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useTheme } from '../../src/hooks/useTheme';
import { colors, spacing, radius, typography } from '../../src/constants/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { theme } = useTheme();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
    ]);
  };

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.center}>
          <Text style={{ fontSize: 48 }}>👤</Text>
          <Text style={[styles.title, { color: theme.text }]}>Not signed in</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={[styles.loginButton, { backgroundColor: colors.primary }]}>
            <Text style={{ color: '#fff', fontWeight: '600' }}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
      </View>

      <View style={styles.content}>
        <View style={[styles.avatarContainer, { backgroundColor: colors.primaryLight }]}>
          <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={[styles.name, { color: theme.text }]}>{user.name}</Text>
        <Text style={[styles.email, { color: theme.textSecondary }]}>{user.email}</Text>
        <View style={[styles.roleBadge, { backgroundColor: user.role === 'admin' ? '#FEF3C7' : '#EEF2FF' }]}>
          <Text style={{ color: user.role === 'admin' ? '#D97706' : colors.primary, fontSize: 13, fontWeight: '600', textTransform: 'capitalize' }}>
            {user.role}
          </Text>
        </View>
      </View>

      <View style={styles.menu}>
        {[
          { label: '📦 My Orders', onPress: () => router.push('/(tabs)/orders') },
          { label: '❓ Help & Support', onPress: () => {} },
          { label: '📄 Privacy Policy', onPress: () => {} },
        ].map(({ label, onPress }) => (
          <TouchableOpacity
            key={label}
            onPress={onPress}
            style={[styles.menuItem, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Text style={[styles.menuLabel, { color: theme.text }]}>{label}</Text>
            <Text style={{ color: theme.textMuted }}>›</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          onPress={handleLogout}
          style={[styles.logoutButton, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}
        >
          <Text style={{ color: colors.error, fontWeight: '600' }}>🚪 Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  headerTitle: { ...typography.h2 },
  content: { alignItems: 'center', paddingVertical: spacing.xl },
  avatarContainer: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  avatarText: { fontSize: 32, fontWeight: '700', color: colors.primary },
  name: { ...typography.h3, marginBottom: 4 },
  email: { ...typography.body, marginBottom: spacing.sm },
  roleBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.full },
  menu: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, borderWidth: 1 },
  menuLabel: { ...typography.body, fontWeight: '500' },
  logoutButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, marginTop: spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { ...typography.h3 },
  loginButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: radius.md, marginTop: spacing.md },
});
