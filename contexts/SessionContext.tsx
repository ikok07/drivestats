import { createContext, useContext, useReducer, type ReactNode } from 'react';

export type Waypoint = {
  latitude: number;
  longitude: number;
  speedKmh: number | null;
  accuracyMeters: number | null;
  altitudeMeters: number | null;
  timestamp: string;
};

type SessionState = {
  isRecording: boolean;
  activeSessionId: string | null;
  waypoints: Waypoint[];
  currentSpeedKmh: number;
  maxSpeedKmh: number;
  totalDistanceMeters: number;
  durationSeconds: number;
};

type SessionAction =
  | { type: 'START_SESSION'; payload: { sessionId: string } }
  | { type: 'END_SESSION' }
  | { type: 'ADD_WAYPOINT'; payload: Waypoint }
  | { type: 'UPDATE_DURATION'; payload: number };

function haversineMeters(a: Waypoint, b: Waypoint): number {
  const R = 6371000;
  const φ1 = (a.latitude * Math.PI) / 180;
  const φ2 = (b.latitude * Math.PI) / 180;
  const Δφ = ((b.latitude - a.latitude) * Math.PI) / 180;
  const Δλ = ((b.longitude - a.longitude) * Math.PI) / 180;
  const s =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'START_SESSION':
      return {
        ...state,
        isRecording: true,
        activeSessionId: action.payload.sessionId,
        waypoints: [],
        currentSpeedKmh: 0,
        maxSpeedKmh: 0,
        totalDistanceMeters: 0,
        durationSeconds: 0,
      };
    case 'END_SESSION':
      return { ...state, isRecording: false, activeSessionId: null };
    case 'ADD_WAYPOINT': {
      const wp = action.payload;
      const prev = state.waypoints[state.waypoints.length - 1];
      const added = prev ? haversineMeters(prev, wp) : 0;
      const speedKmh = wp.speedKmh ?? 0;
      return {
        ...state,
        waypoints: [...state.waypoints, wp],
        currentSpeedKmh: speedKmh,
        maxSpeedKmh: Math.max(state.maxSpeedKmh, speedKmh),
        totalDistanceMeters: state.totalDistanceMeters + added,
      };
    }
    case 'UPDATE_DURATION':
      return { ...state, durationSeconds: action.payload };
    default:
      return state;
  }
}

const initialState: SessionState = {
  isRecording: false,
  activeSessionId: null,
  waypoints: [],
  currentSpeedKmh: 0,
  maxSpeedKmh: 0,
  totalDistanceMeters: 0,
  durationSeconds: 0,
};

const SessionContext = createContext<{
  state: SessionState;
  dispatch: React.Dispatch<SessionAction>;
} | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);
  return <SessionContext.Provider value={{ state, dispatch }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
