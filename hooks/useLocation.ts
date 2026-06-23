import { useState, useEffect, useCallback, useRef } from 'react';
import * as Location from 'expo-location';
import { LOCATION_TASK_NAME } from '~/lib/constants';

type LocationState = Location.LocationObject | null;

export function useLocation() {
  const [location, setLocation] = useState<LocationState>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const watchRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    (async () => {
      const { status: fg } = await Location.requestForegroundPermissionsAsync();
      if (fg !== 'granted') { setHasPermission(false); return; }
      const { status: bg } = await Location.requestBackgroundPermissionsAsync();
      setHasPermission(bg === 'granted');

      // Start foreground watch for UI updates
      watchRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 5 },
        (loc) => setLocation(loc),
      );
    })();

    return () => {
      watchRef.current?.remove();
    };
  }, []);

  const startBackgroundTracking = useCallback(async () => {
    const isRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME).catch(() => false);
    if (!isRunning) {
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 3000,
        distanceInterval: 10,
        foregroundService: {
          notificationTitle: 'DriveStats',
          notificationBody: 'Recording your drive…',
          notificationColor: '#2FA084',
        },
        showsBackgroundLocationIndicator: true,
      });
    }
  }, []);

  const stopBackgroundTracking = useCallback(async () => {
    const isRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME).catch(() => false);
    if (isRunning) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
    }
  }, []);

  return { location, hasPermission, startBackgroundTracking, stopBackgroundTracking };
}
