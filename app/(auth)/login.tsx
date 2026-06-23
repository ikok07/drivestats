import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useState, useMemo } from 'react';
import { useAuth } from '~/contexts/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Input } from '~/components/ui/Input';
import { Button } from '~/components/ui/Button';

type FieldErrors = { email?: string; password?: string };

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!email.trim()) errors.email = 'Email is required.';
  else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
}

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Recompute errors on every render — real-time
  const fieldErrors = useMemo(() => validate(email, password), [email, password]);
  const isFormValid = Object.keys(fieldErrors).length === 0;

  const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));

  const handleLogin = async () => {
    // Mark all fields as touched to reveal any remaining errors
    setTouched({ email: true, password: true });
    if (!isFormValid) return;

    setFormError(null);
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)/current');
    } catch (e: any) {
      const raw: string = e?.message ?? '';
      const msg = raw.toLowerCase().includes('network')
        ? 'No internet connection. Please try again.'
        : raw || 'Check your credentials and try again.';
      setFormError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-6 pt-16 pb-10"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View className="w-10 h-1 bg-green rounded-full mb-8" />
            <Text className="text-4xl font-black text-foreground tracking-tight">Welcome back</Text>
            <Text className="text-muted text-base mt-2">Sign in to continue tracking.</Text>
          </Animated.View>

          {/* Form-level error */}
          {formError && (
            <Animated.View entering={FadeInUp.springify()} style={{ marginTop: 24 }}>
              <View style={{ backgroundColor: '#FFF5F5', borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 }}>
                <Text style={{ color: '#EF4444', fontSize: 14, fontWeight: '500' }} accessibilityRole="alert">
                  {formError}
                </Text>
              </View>
            </Animated.View>
          )}

          {/* Fields */}
          <Animated.View entering={FadeInUp.delay(200).springify()} className="mt-8 gap-y-4">
            <Input
              label="Email"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              value={email}
              onChangeText={(v) => { setEmail(v); setFormError(null); }}
              onBlur={() => touch('email')}
              error={touched.email ? fieldErrors.email : undefined}
            />

            <Input
              label="Password"
              placeholder="••••••••"
              secureTextEntry
              secureToggle
              autoComplete="current-password"
              textContentType="password"
              value={password}
              onChangeText={(v) => { setPassword(v); setFormError(null); }}
              onBlur={() => touch('password')}
              error={touched.password ? fieldErrors.password : undefined}
            />
          </Animated.View>

          {/* CTA */}
          <Animated.View entering={FadeInUp.delay(300).springify()} className="mt-8">
            <Button onPress={handleLogin} loading={loading} disabled={!isFormValid}>
              Sign In
            </Button>
          </Animated.View>

          {/* Footer */}
          <Animated.View entering={FadeInUp.delay(400).springify()} className="mt-8 items-center">
            <Button
              onPress={() => router.push('/(auth)/register')}
              variant="ghost"
              size="sm"
              accessibilityLabel="Create a new account"
            >
              Don't have an account? Sign Up
            </Button>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
