export type Session = {
  id: string;
  userId: string;
  status: 'active' | 'completed';
  startedAt: Date;
  endedAt: Date | null;
  distanceMeters: number;
  maxSpeedKmh: number;
  avgSpeedKmh: number;
  durationSeconds: number;
  createdAt: Date;
};
