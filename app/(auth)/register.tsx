import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { Button } from '../../src/components/Button';
import { useTheme } from '../../src/hooks/useTheme';
import { colors, spacing, radius, typography } from '../../src/constants/theme';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register, isLoading } = useAuthStore();
  const { theme } = useTheme();
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password) { setError('Please fill in all fields'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setError('');
    try {
      await register(name, email, password);
      router.replace('/(tabs)');
    } catch (e: unknown) {
      setError((e as Error).message || 'Registration failed');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>🛍️</Text>
          </View>
          <Text style={[styles.title, { color: theme.text }]}>Create account</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Join MiniShop today</Text>
        </View>

        <View style={styles.form}>
          {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

          {[
            { label: 'Full Name', value: name, setter: setName, placeholder: 'John Doe', keyboardType: 'default' as const, autoCapitalize: 'words' as const },
            { label: 'Email', value: email, setter: setEmail, placeholder: 'your@email.com', keyboardType: 'email-address' as const, autoCapitalize: 'none' as const },
            { label: 'Password', value: password, setter: setPassword, placeholder: '••••••••', keyboardType: 'default' as const, autoCapitalize: 'none' as const, secure: true },
          ].map(({ label, value, setter, placeholder, keyboardType, autoCapitalize, secure }) => (
            <View key={label} style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
              <TextInput
                value={value}
                onChangeText={setter}
                style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
                placeholder={placeholder}
                placeholderTextColor={theme.textMuted}
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize}
                secureTextEntry={secure}
              />
            </View>
          ))}

          <Button title="Create Account" onPress={handleRegister} loading={isLoading} fullWidth style={{ marginTop: 8 }} />

          <View style={styles.footer}>
            <Text style={{ color: theme.textSecondary }}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: spacing.lg, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  logoContainer: { width: 80, height: 80, borderRadius: 24, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  logoIcon: { fontSize: 40 },
  title: { ...typography.h2, marginBottom: 4 },
  subtitle: { ...typography.body },
  form: { width: '100%' },
  inputGroup: { marginBottom: spacing.md },
  label: { ...typography.bodySmall, fontWeight: '500', marginBottom: 6 },
  input: { borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 13, ...typography.body },
  errorBox: { backgroundColor: '#FEF2F2', borderRadius: 8, padding: spacing.sm, marginBottom: spacing.md },
  errorText: { color: colors.error, ...typography.bodySmall },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
});
