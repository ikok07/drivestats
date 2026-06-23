import { View, Text, StyleSheet } from 'react-native';
import { formatDistance, formatSpeed, formatDuration } from '~/lib/utils';

type Props = {
  distanceMeters: number;
  maxSpeedKmh: number;
  durationSeconds: number;
  avgSpeedKmh?: number;
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center gap-y-1">
      <Text className="text-2xl font-black text-foreground">{value}</Text>
      <Text className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</Text>
    </View>
  );
}

function Divider() {
  return <View className="w-px h-10 bg-border" />;
}

export function StatsBar({ distanceMeters, maxSpeedKmh, durationSeconds, avgSpeedKmh }: Props) {
  return (
    <View style={styles.container} className="flex-row items-center px-4 py-4">
      <Stat label="Distance" value={formatDistance(distanceMeters)} />
      <Divider />
      <Stat label="Top Speed" value={`${formatSpeed(maxSpeedKmh)} km/h`} />
      <Divider />
      <Stat label="Duration" value={formatDuration(durationSeconds)} />
      {avgSpeedKmh != null && (
        <>
          <Divider />
          <Stat label="Avg Speed" value={`${formatSpeed(avgSpeedKmh)} km/h`} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
});
