import { View, Text, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useState, useEffect, useCallback } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SessionCard, type Session } from '~/components/SessionCard/SessionCard';
import { Button } from '~/components/ui/Button';
import { request } from '~/lib/api';

export default function HistoryScreen() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await request<{ data: { sessions: Session[] } }>('/api/v1/sessions?limit=50');
      setSessions(res.data.sessions);
      setError(null);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load sessions.');
    }
  }, []);

  useEffect(() => {
    fetchSessions().finally(() => setLoading(false));
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchSessions();
    setRefreshing(false);
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#2FA084" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Animated.View entering={FadeInDown.delay(100).springify()} className="px-6 pt-6 pb-4">
        <View className="w-10 h-1 bg-green rounded-full mb-4" />
        <Text className="text-3xl font-black text-foreground tracking-tight">Drive History</Text>
        <Text className="text-muted text-sm mt-1">{sessions.length} recorded sessions</Text>
      </Animated.View>

      {error ? (
        <View className="flex-1 items-center justify-center px-8 gap-y-4">
          <Text className="text-foreground text-lg font-bold text-center">Couldn't load sessions</Text>
          <Text className="text-muted text-sm text-center">{error}</Text>
          <Button onPress={fetchSessions} variant="secondary" size="md">
            Try Again
          </Button>
        </View>
      ) : sessions.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-16 h-16 bg-surface rounded-2xl items-center justify-center mb-4">
            <Text className="text-3xl">🚗</Text>
          </View>
          <Text className="text-xl font-black text-foreground text-center">No drives yet</Text>
          <Text className="text-muted text-sm text-center mt-2 leading-relaxed">
            Head to the Current tab and start recording your first drive.
          </Text>
        </View>
      ) : (
        <FlashList
          data={sessions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
          renderItem={({ item, index }) => <SessionCard session={item} index={index} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2FA084" />
          }
        />
      )}
    </SafeAreaView>
  );
}
