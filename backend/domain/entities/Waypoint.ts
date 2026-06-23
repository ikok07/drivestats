export type Waypoint = {
  id: string;
  sessionId: string;
  latitude: number;
  longitude: number;
  speedKmh: number | null;
  accuracyMeters: number | null;
  altitudeMeters: number | null;
  timestamp: Date;
};
