import { View, Text, Alert, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '~/contexts/AuthContext';
import { Input } from '~/components/ui/Input';
import { Button } from '~/components/ui/Button';

export default function ProfileScreen() {
  const { state, updateUser, signOut } = useAuth();
  const user = state.user;

  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const initials = (user?.name ?? 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSaveName = async () => {
    if (!name.trim()) {
      setNameError('Name cannot be empty.');
      return;
    }
    setNameError(undefined);
    setLoading(true);
    try {
      await updateUser(name.trim());
      setEditingName(false);
    } catch (e: any) {
      setNameError(e.message ?? 'Failed to update name. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingName(false);
    setName(user?.name ?? '');
    setNameError(undefined);
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1" contentContainerClassName="px-6 py-6" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <View className="w-10 h-1 bg-green rounded-full mb-6" />
          <Text className="text-3xl font-black text-foreground tracking-tight">Profile</Text>
        </Animated.View>

        {/* Avatar + Name */}
        <Animated.View entering={FadeInUp.delay(200).springify()} className="mt-8 items-center">
          <View style={styles.avatar}>
            <Text className="text-3xl font-black text-white">{initials}</Text>
          </View>
          <Text className="text-xl font-black text-foreground mt-4">{user?.name}</Text>
          <Text className="text-muted text-sm mt-1">{user?.email}</Text>
        </Animated.View>

        {/* Edit name */}
        <Animated.View entering={FadeInUp.delay(300).springify()} className="mt-10">
          <Text className="text-xs font-bold uppercase tracking-widest text-muted mb-3">
            Display Name
          </Text>

          {editingName ? (
            <View className="gap-y-3">
              <Input
                label=""
                value={name}
                onChangeText={(v) => { setName(v); setNameError(undefined); }}
                autoFocus
                error={nameError}
                autoComplete="name"
                textContentType="name"
              />
              <View className="flex-row gap-x-3">
                <View className="flex-1">
                  <Button onPress={handleSaveName} loading={loading} size="md">
                    Save
                  </Button>
                </View>
                <View className="flex-1">
                  <Button onPress={handleCancelEdit} variant="secondary" size="md">
                    Cancel
                  </Button>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.infoRow} className="flex-row items-center justify-between px-4 py-3.5">
              <Text className="text-foreground text-base">{user?.name}</Text>
              <Button onPress={() => setEditingName(true)} variant="ghost" size="sm">
                Edit
              </Button>
            </View>
          )}
        </Animated.View>

        {/* Account Info */}
        <Animated.View entering={FadeInUp.delay(400).springify()} className="mt-8">
          <Text className="text-xs font-bold uppercase tracking-widest text-muted mb-3">
            Account
          </Text>
          <View style={styles.infoRow} className="px-4 py-3.5">
            <Text className="text-muted text-xs font-semibold uppercase tracking-wider mb-1">Email</Text>
            <Text className="text-foreground text-base">{user?.email}</Text>
          </View>
        </Animated.View>

        {/* Sign Out */}
        <Animated.View entering={FadeInUp.delay(500).springify()} className="mt-10">
          <Button onPress={handleSignOut} variant="destructive" size="md">
            Sign Out
          </Button>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#2FA084',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2FA084',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  infoRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
});
