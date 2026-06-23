// Non-color runtime constants only.
// Colors belong in global.css CSS variables + tailwind.config.js, NOT here.

export const LOCATION_TASK_NAME = 'drivestats-background-location';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

// SVG stroke colors — must be hex since SVG props don't support className
export const SVG_COLORS = {
  track: '#E5E7EB',    // --border
  active: '#2FA084',   // --primary
  hero: '#0F172A',     // --hero
} as const;

export const STORAGE_KEYS = {
  ONBOARDING_DONE: 'drivestats_onboarding_done',
  ACTIVE_SESSION_ID: 'drivestats_active_session_id',
} as const;
