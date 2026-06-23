import { View, Text, StyleSheet, Platform, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useRef, useCallback, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSession } from '~/contexts/SessionContext';
import { useLocation } from '~/hooks/useLocation';
import { DriveMapView } from '~/components/DriveMap/DriveMapView';
import { Speedometer } from '~/components/Speedometer/Speedometer';
import { StatsBar } from '~/components/StatsBar/StatsBar';
import { RecordFAB } from '~/components/RecordFAB/RecordFAB';
import { request } from '~/lib/api';
import { STORAGE_KEYS } from '~/lib/constants';
import { formatDistance, formatDuration, formatSpeed } from '~/lib/utils';
import Animated, {
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';

// Liquid Glass — iOS 26+ only
let LiquidGlassView: React.ComponentType<any> | null = null;
let isLiquidGlassSupported = false;
try {
  const lg = require('@callstack/liquid-glass');
  LiquidGlassView = lg.LiquidGlassView;
  isLiquidGlassSupported = lg.isLiquidGlassSupported ?? false;
} catch {}

const TIMING = { duration: 260, easing: Easing.out(Easing.cubic) };
const HANDLE_H  = 30;
const MINI_H    = 68;
const COLLAPSED_H = MINI_H; // handle hides when collapsed — no dead space

export default function CurrentScreen() {
  const { state: session, dispatch } = useSession();
  const { location, hasPermission, startBackgroundTracking, stopBackgroundTracking } = useLocation();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // progress: 0 = fully expanded, 1 = fully collapsed
  const progress    = useSharedValue(0);
  const isCollapsed = useSharedValue(false);
  const measuredH   = useSharedValue(0); // full content height measured by onLayout

  const [collapsed, setCollapsed] = useState(false);

  // ── helpers (JS thread) ──────────────────────────────────────────────────
  const doCollapse = useCallback(() => {
    progress.value = withTiming(1, TIMING);
    isCollapsed.value = true;
    setCollapsed(true);
  }, []);

  const doExpand = useCallback(() => {
    progress.value = withTiming(0, TIMING);
    isCollapsed.value = false;
    setCollapsed(false);
  }, []);

  // ── pan gesture (UI thread) ──────────────────────────────────────────────
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (isCollapsed.value) {
        // swiping UP (translationY < 0) → expand direction
        const drag = Math.max(0, -e.translationY);        // positive when swiping up
        progress.value = Math.max(0, 1 - drag / 120);
      } else {
        // swiping DOWN (translationY > 0) → collapse direction
        const drag = Math.max(0, e.translationY);
        progress.value = Math.min(1, drag / 120);
      }
    })
    .onEnd((e) => {
      const goCollapse = isCollapsed.value
        ? e.velocityY > 200 || progress.value > 0.55   // stay/go collapsed: downswipe or barely moved
        : e.velocityY > 400 || progress.value > 0.45;  // collapse: fast down or halfway

      if (goCollapse) {
        runOnJS(doCollapse)();
      } else {
        runOnJS(doExpand)();
      }
    });

  // ── animated styles ──────────────────────────────────────────────────────
  const containerStyle = useAnimatedStyle(() => ({
    height: measuredH.value > 0
      ? interpolate(progress.value, [0, 1], [HANDLE_H + measuredH.value, COLLAPSED_H])
      : undefined,
    overflow: 'hidden' as const,
    borderRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  }));

  // Handle fades out as card collapses so it doesn't eat space in mini view
  const handleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.4], [1, 0]),
    // Collapse handle height to 0 so mini slot starts at the very top
    height: interpolate(progress.value, [0, 1], [HANDLE_H, 0]),
    overflow: 'hidden' as const,
  }));

  const fullOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.35], [1, 0]),
  }));

  const miniOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.6, 1], [0, 1]),
  }));

  // ── location & timer ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!location || !session.isRecording) return;
    dispatch({
      type: 'ADD_WAYPOINT',
      payload: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        speedKmh: location.coords.speed != null ? location.coords.speed * 3.6 : null,
        accuracyMeters: location.coords.accuracy,
        altitudeMeters: location.coords.altitude,
        timestamp: new Date(location.timestamp).toISOString(),
      },
    });
  }, [location]);

  useEffect(() => {
    if (session.isRecording) {
      const start = Date.now() - session.durationSeconds * 1000;
      timerRef.current = setInterval(() => {
        dispatch({ type: 'UPDATE_DURATION', payload: Math.floor((Date.now() - start) / 1000) });
      }, 1000);
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [session.isRecording]);

  const handleRecord = useCallback(async () => {
    if (!session.isRecording) {
      try {
        const res = await request<{ data: { session: { id: string } } }>('/api/v1/sessions', { method: 'POST' });
        await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION_ID, res.data.session.id);
        dispatch({ type: 'START_SESSION', payload: { sessionId: res.data.session.id } });
        await startBackgroundTracking();
      } catch (e) { console.warn('Failed to start session', e); }
    } else {
      try {
        await stopBackgroundTracking();
        if (session.activeSessionId) {
          await request(`/api/v1/sessions/${session.activeSessionId}/end`, { method: 'PATCH' });
          await AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION_ID);
        }
        dispatch({ type: 'END_SESSION' });
      } catch (e) {
        console.warn('Failed to end session', e);
        dispatch({ type: 'END_SESSION' });
      }
    }
  }, [session.isRecording, session.activeSessionId]);

  const userLocation = location
    ? { latitude: location.coords.latitude, longitude: location.coords.longitude }
    : null;

  if (hasPermission === false) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-8">
        <Text className="text-2xl font-black text-foreground text-center">Location Access Required</Text>
        <Text className="text-muted text-base mt-4 text-center leading-relaxed">
          DriveStats needs location permission to track your drives. Please enable it in Settings.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1">
      {/* Full-screen map */}
      <DriveMapView
        waypoints={session.waypoints}
        userLocation={userLocation}
        onInteractionStart={doCollapse}
      />

      {/* Recording badge */}
      <SafeAreaView edges={['top']} className="absolute inset-x-0 top-0 pointer-events-none">
        <Animated.View entering={FadeInUp.delay(200).springify()} pointerEvents="none">
          {session.isRecording && (
            <View className="mx-4 mt-2 items-center">
              <View className="bg-destructive self-center rounded-full px-4 py-1.5 flex-row items-center gap-x-2">
                <View className="w-2 h-2 bg-white rounded-full" />
                <Text className="text-white text-xs font-bold uppercase tracking-widest">Recording</Text>
              </View>
            </View>
          )}
        </Animated.View>
      </SafeAreaView>

      {/* ── Bottom gauge card ─────────────────────────────────── */}
      <SafeAreaView edges={['bottom']} className="absolute inset-x-0 bottom-0" pointerEvents="box-none">
        <Animated.View
          entering={FadeInUp.delay(300).springify()}
          style={styles.cardWrapper}
        >
          {/*
            Structure:
              Animated.View (overflow:hidden, animated height)   ← clips content
                BlurView / LiquidGlass (absoluteFill)             ← glass background
                GestureDetector > drag handle                     ← always visible at top
                Full content                                      ← fades out when collapsing
                Mini slot (absoluteFill, pointerEvents aware)     ← fades in when collapsing
          */}
          <GestureDetector gesture={panGesture}>
          <Animated.View style={containerStyle}>
            {/* Glass background */}
            <View style={[StyleSheet.absoluteFill, styles.cardBg]} />
            {Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView ? (
              <LiquidGlassView mode="regular" style={StyleSheet.absoluteFill} />
            ) : (
              <BlurView intensity={60} tint="light" style={StyleSheet.absoluteFill} experimentalBlurMethod="dimezisBlurView" />
            )}

            {/* Drag handle — shrinks to 0 height when collapsed */}
            <Animated.View style={handleStyle}>
              <View style={styles.handle}>
                <View style={styles.pill} />
              </View>
            </Animated.View>

            {/* Full content — measured here so container knows its height */}
            <Animated.View
              style={fullOpacity}
              pointerEvents={collapsed ? 'none' : 'auto'}
              onLayout={(e) => { measuredH.value = e.nativeEvent.layout.height; }}
            >
              <View style={styles.fullContent}>
                <Speedometer speedKmh={session.currentSpeedKmh} />
                <View className="mt-4">
                  <StatsBar
                    distanceMeters={session.totalDistanceMeters}
                    maxSpeedKmh={session.maxSpeedKmh}
                    durationSeconds={session.durationSeconds}
                  />
                </View>
                <View className="items-center mt-6 mb-2">
                  <RecordFAB isRecording={session.isRecording} onPress={handleRecord} />
                </View>
              </View>
            </Animated.View>

            {/* Mini slot — absolutely fills the container, visible only when collapsed */}
            <Animated.View style={[StyleSheet.absoluteFill, styles.miniSlot, miniOpacity]} pointerEvents={collapsed ? 'auto' : 'none'}>
              <Pressable style={styles.miniRow} onPress={doExpand} accessibilityLabel="Expand gauge card">
                {session.isRecording && <View style={styles.recDot} />}

                <View style={styles.miniStat}>
                  <Text style={styles.miniSpeed}>{Math.round(session.currentSpeedKmh)}</Text>
                  <Text style={styles.miniUnit}>km/h</Text>
                </View>

                <View style={styles.miniDivider} />

                <View style={styles.miniStat}>
                  <Text style={styles.miniVal}>{formatDistance(session.totalDistanceMeters)}</Text>
                  <Text style={styles.miniLbl}>dist</Text>
                </View>

                <View style={styles.miniDivider} />

                <View style={styles.miniStat}>
                  <Text style={styles.miniVal}>{formatDuration(session.durationSeconds)}</Text>
                  <Text style={styles.miniLbl}>time</Text>
                </View>

                <View style={styles.miniDivider} />

                <View style={styles.miniStat}>
                  <Text style={styles.miniVal}>{formatSpeed(session.maxSpeedKmh)}</Text>
                  <Text style={styles.miniLbl}>top</Text>
                </View>

                <Text style={styles.chevron}>↑</Text>
              </Pressable>
            </Animated.View>
          </Animated.View>
          </GestureDetector>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  cardBg: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 28,
  },
  handle: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
    zIndex: 10,
  },
  pill: {
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  fullContent: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  miniSlot: {
    top: 0,
    justifyContent: 'flex-end',
    paddingBottom: 4,
  },
  miniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
  },
  recDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 2,
  },
  miniStat: {
    flex: 1,
    alignItems: 'center',
  },
  miniSpeed: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0A0A0A',
    lineHeight: 26,
  },
  miniUnit: {
    fontSize: 9,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  miniVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0A0A0A',
    lineHeight: 17,
  },
  miniLbl: {
    fontSize: 9,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  miniDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  chevron: {
    fontSize: 15,
    color: '#2FA084',
    fontWeight: '700',
    marginLeft: 4,
  },
});
