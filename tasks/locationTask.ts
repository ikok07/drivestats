import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LOCATION_TASK_NAME, STORAGE_KEYS } from '~/lib/constants';

type LocationData = {
  locations: Location.LocationObject[];
};

TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }: TaskManager.TaskManagerTaskBody<LocationData>) => {
  if (error) {
    console.warn('[LocationTask] error:', error.message);
    return;
  }
  if (!data?.locations?.length) return;

  try {
    const sessionId = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION_ID);
    if (!sessionId) return;

    const key = `drivestats_waypoints_${sessionId}`;
    const existing = await AsyncStorage.getItem(key);
    const waypoints: object[] = existing ? JSON.parse(existing) : [];

    for (const loc of data.locations) {
      waypoints.push({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        speedKmh: loc.coords.speed != null ? loc.coords.speed * 3.6 : null,
        accuracyMeters: loc.coords.accuracy,
        altitudeMeters: loc.coords.altitude,
        timestamp: new Date(loc.timestamp).toISOString(),
      });
    }

    await AsyncStorage.setItem(key, JSON.stringify(waypoints));
  } catch (e) {
    console.warn('[LocationTask] storage error:', e);
  }
});
