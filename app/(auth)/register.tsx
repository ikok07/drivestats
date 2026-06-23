import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useState, useMemo } from 'react';
import { useAuth } from '~/contexts/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Input } from '~/components/ui/Input';
import { Button } from '~/components/ui/Button';

type FieldErrors = { name?: string; email?: string; password?: string };

function validate(name: string, email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!name.trim()) errors.name = 'Full name is required.';
  if (!email.trim()) errors.email = 'Email is required.';
  else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  else if (password.length < 8) errors.password = 'At least 8 characters required.';
  return errors;
}

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Recompute on every render — real-time
  const fieldErrors = useMemo(() => validate(name, email, password), [name, email, password]);
  const isFormValid = Object.keys(fieldErrors).length === 0;

  const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));

  const handleRegister = async () => {
    // Reveal all errors at once on submit attempt
    setTouched({ name: true, email: true, password: true });
    if (!isFormValid) return;

    setFormError(null);
    setLoading(true);
    try {
      await signUp(name.trim(), email.trim(), password);
      router.replace('/(tabs)/current');
    } catch (e: any) {
      const raw: string = e?.message ?? '';
      const msg = raw.toLowerCase().includes('network')
        ? 'No internet connection. Please try again.'
        : raw || 'Something went wrong. Please try again.';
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
          contentContainerClassName="px-6 pt-10 pb-10"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <Button onPress={() => router.back()} variant="ghost" size="sm" className="self-start -ml-2 mb-6">
            ← Back
          </Button>

          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View className="w-10 h-1 bg-green rounded-full mb-8" />
            <Text className="text-4xl font-black text-foreground tracking-tight">Create account</Text>
            <Text className="text-muted text-base mt-2">Start tracking your drives today.</Text>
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
              label="Full Name"
              placeholder="Alex Johnson"
              autoComplete="name"
              textContentType="name"
              value={name}
              onChangeText={(v) => { setName(v); setFormError(null); }}
              onBlur={() => touch('name')}
              error={touched.name ? fieldErrors.name : undefined}
            />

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
              placeholder="Min. 8 characters"
              secureTextEntry
              secureToggle
              autoComplete="new-password"
              textContentType="newPassword"
              value={password}
              onChangeText={(v) => { setPassword(v); setFormError(null); }}
              onBlur={() => touch('password')}
              error={touched.password ? fieldErrors.password : undefined}
              hint={!touched.password || !fieldErrors.password ? 'At least 8 characters' : undefined}
            />
          </Animated.View>

          {/* CTA */}
          <Animated.View entering={FadeInUp.delay(300).springify()} className="mt-8">
            <Button onPress={handleRegister} loading={loading} disabled={!isFormValid}>
              Create Account
            </Button>
          </Animated.View>

          {/* Footer */}
          <Animated.View entering={FadeInUp.delay(400).springify()} className="mt-8 items-center">
            <Button
              onPress={() => router.back()}
              variant="ghost"
              size="sm"
              accessibilityLabel="Sign in to existing account"
            >
              Already have an account? Sign In
            </Button>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
