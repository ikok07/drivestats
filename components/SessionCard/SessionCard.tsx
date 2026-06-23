import { Pressable, View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { formatDate, formatTime, formatDistance, formatSpeed, formatDuration } from '~/lib/utils';

export type Session = {
  id: string;
  startedAt: string;
  endedAt: string | null;
  distanceMeters: number;
  maxSpeedKmh: number;
  avgSpeedKmh: number;
  durationSeconds: number;
};

type Props = {
  session: Session;
  index?: number;
  onPress?: () => void;
};

export function SessionCard({ session, index = 0, onPress }: Props) {
  return (
    <Animated.View entering={FadeInUp.delay(index * 60).springify()} style={styles.wrapper}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.82 }]}
      >
        {/* Header row */}
        <View className="flex-row items-center justify-between mb-3">
          <View>
            <Text className="text-base font-bold text-foreground">
              {formatDate(session.startedAt)}
            </Text>
            <Text className="text-sm text-muted mt-0.5">
              {formatTime(session.startedAt)}
            </Text>
          </View>
          <View style={styles.durationBadge}>
            <Text className="text-sm font-bold text-green">
              {formatDuration(session.durationSeconds)}
            </Text>
          </View>
        </View>

        {/* Stats row */}
        <View className="flex-row gap-x-6">
          <View>
            <Text className="text-xl font-black text-foreground">
              {formatDistance(session.distanceMeters)}
            </Text>
            <Text className="text-xs font-semibold uppercase tracking-widest text-muted mt-0.5">
              Distance
            </Text>
          </View>
          <View>
            <Text className="text-xl font-black text-foreground">
              {formatSpeed(session.avgSpeedKmh)}
              <Text className="text-sm font-semibold text-muted"> km/h</Text>
            </Text>
            <Text className="text-xs font-semibold uppercase tracking-widest text-muted mt-0.5">
              Avg Speed
            </Text>
          </View>
          <View>
            <Text className="text-xl font-black text-foreground">
              {formatSpeed(session.maxSpeedKmh)}
              <Text className="text-sm font-semibold text-muted"> km/h</Text>
            </Text>
            <Text className="text-xs font-semibold uppercase tracking-widest text-muted mt-0.5">
              Top Speed
            </Text>
          </View>
        </View>

        {/* Green accent bottom bar */}
        <View className="mt-3 h-0.5 bg-green rounded-full w-12" />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  durationBadge: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});
