import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { apiRequest } from '../../src/lib/api';
import { Button } from '../../src/components/Button';
import { useTheme } from '../../src/hooks/useTheme';
import { colors, spacing, radius, typography } from '../../src/constants/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const { theme } = useTheme();
  const router = useRouter();

  const handleSubmit = async () => {
    if (!email) { setError('Please enter your email'); return; }
    setError(''); setLoading(true);
    try {
      await apiRequest('/auth/forgot-password', { method: 'POST', body: { email } });
      setSent(true);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Reset Password</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {sent ? 'Check your email for the reset link.' : "Enter your email and we'll send a reset link."}
          </Text>
        </View>

        {!sent ? (
          <View style={styles.form}>
            {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
                placeholder="your@email.com"
                placeholderTextColor={theme.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <Button title="Send Reset Link" onPress={handleSubmit} loading={loading} fullWidth />
          </View>
        ) : (
          <View style={styles.successBox}>
            <Text style={{ fontSize: 48, textAlign: 'center', marginBottom: 16 }}>📧</Text>
            <Text style={{ color: theme.textSecondary, textAlign: 'center', ...typography.body }}>
              If an account with that email exists, you'll receive a reset link shortly.
            </Text>
          </View>
        )}

        <Button title="Back to Login" onPress={() => router.back()} variant="ghost" fullWidth style={{ marginTop: 16 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: spacing.lg, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  title: { ...typography.h2, marginBottom: 4 },
  subtitle: { ...typography.body, textAlign: 'center' },
  form: { width: '100%' },
  inputGroup: { marginBottom: spacing.md },
  label: { ...typography.bodySmall, fontWeight: '500', marginBottom: 6 },
  input: { borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 13, ...typography.body },
  errorBox: { backgroundColor: '#FEF2F2', borderRadius: 8, padding: spacing.sm, marginBottom: spacing.md },
  errorText: { color: colors.error, ...typography.bodySmall },
  successBox: { alignItems: 'center', padding: spacing.lg },
});
