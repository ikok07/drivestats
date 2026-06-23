# Copilot Instructions — React Native Expo App

You are an expert React Native engineer working inside a project that uses **Expo SDK** (latest stable, currently SDK 56), **Expo Router** (file-based routing), **NativeWind v4** (Tailwind CSS for React Native), **React Native Reusables** (shadcn/ui-style component library), and **React Context API** for state management.

Read these instructions fully before touching any file. When in doubt, re-read the relevant section.

---

## Table of Contents
    
1. [Project Philosophy](#1-project-philosophy)
2. [Folder Structure](#2-folder-structure)
3. [Tech Stack at a Glance](#3-tech-stack-at-a-glance)
4. [Expo SDK & Modules](#4-expo-sdk--modules)
5. [Expo Router](#5-expo-router)
6. [NativeWind v4](#6-nativewind-v4)
7. [React Native Reusables](#7-react-native-reusables)
8. [State Management — React Context API](#8-state-management--react-context-api)
9. [Native UI & iOS Liquid Glass](#9-native-ui--ios-liquid-glass)
10. [Security — Sensitive Data](#10-security--sensitive-data)
11. [TypeScript](#11-typescript)
12. [General Code Style](#12-general-code-style)
13. [Do & Don't Cheat-Sheet](#13-do--dont-cheat-sheet)

---

## 1. Project Philosophy

- **Native first.** The app must feel genuinely native on both iOS and Android. Avoid JavaScript-emulated UI where a real native component exists. Use `@expo/ui` (SwiftUI / Jetpack Compose bindings) for controls where it makes the UX significantly better.
- **No `src/` folder.** All application code lives directly under the project root (e.g. `app/`, `components/`, `contexts/`, `lib/`, `hooks/`).
- **Security by default.** Sensitive information — tokens, passwords, API keys, secrets — must **never** appear in JavaScript state, `AsyncStorage`, logs, bundle constants, or environment variables that ship with the binary. They go into platform secure storage only (see §10).
- **Context only.** Do not introduce Redux, Zustand, Jotai, MobX, or any third-party state library. Use React Context + `useReducer` / `useState` exclusively.
- **Consistency.** Follow the conventions in these instructions even when a "clever" shortcut seems tempting. Consistency beats cleverness.

---

## 2. Folder Structure

```
project-root/
├── app/                        # Expo Router — routes only (screens, layouts)
│   ├── _layout.tsx             # Root layout: providers, splash, theme
│   ├── index.tsx               # Entry route "/"
│   ├── (auth)/                 # Route group — auth flows
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (tabs)/                 # Route group — main tab navigator
│   │   ├── _layout.tsx
│   │   ├── home.tsx
│   │   └── profile.tsx
│   └── [dynamic].tsx           # Dynamic segments when needed
│
├── components/                 # Shared UI components
│   ├── ui/                     # RNR / custom primitives (shadcn-style)
│   └── [Feature]/              # Feature-scoped components
│
├── contexts/                   # React Context definitions
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx
│
├── hooks/                      # Custom hooks
│   ├── useAuth.ts
│   └── useSecureStorage.ts
│
├── lib/                        # Pure utilities, helpers, constants
│   ├── constants.ts            # Navigation theme colors, misc constants
│   ├── secureStorage.ts        # Wrapper around expo-secure-store
│   └── utils.ts                # cn() helper (clsx + tailwind-merge)
│
├── assets/                     # Static assets (fonts, images, icons)
│
├── global.css                  # NativeWind CSS variables + Tailwind imports
├── tailwind.config.ts          # Tailwind / NativeWind config
├── metro.config.js             # Metro + NativeWind integration
├── babel.config.js             # Babel — NativeWind preset
├── app.json                    # Expo config
└── tsconfig.json               # TypeScript config with ~ alias
```

> **Rule:** `app/` contains only route files. No business logic, no contexts, no utility functions live inside `app/`. Route files import from `components/`, `contexts/`, `hooks/`, and `lib/`.

---

## 3. Tech Stack at a Glance

| Concern | Library |
|---|---|
| Framework | Expo SDK 56 (managed workflow) |
| Routing | expo-router |
| Styling | NativeWind v4 + Tailwind CSS |
| Component library | React Native Reusables (RNR) |
| State management | React Context API |
| Native UI bindings | @expo/ui (SwiftUI / Jetpack Compose) |
| Secure storage | expo-secure-store |
| Splash screen | expo-splash-screen |
| Navigation theme | @react-navigation/native (via expo-router) |
| Liquid Glass (iOS 26+) | @callstack/liquid-glass |
| Icons | expo-symbols (SF Symbols on iOS) |

---

## 4. Expo SDK & Modules

### General rules

- Always install Expo-compatible versions with `npx expo install <package>` — never `npm install` or `yarn add` for Expo modules, to avoid version mismatches.
- Use `expo-constants` for non-sensitive build-time config (`Constants.expoConfig`).
- Use `expo-linking` for deep links.
- Use `expo-status-bar` instead of React Native's built-in `StatusBar`.
- Use `expo-system-ui` to set the root background color and prevent theme flash.
- Use `expo-font` + `useFonts` or the static font loading pattern for custom fonts.
- Use `expo-image` instead of React Native's `<Image>` for better performance and caching.
- Use `expo-haptics` for tactile feedback on interactive elements — it makes the app feel native.
- Use `expo-blur` for blur effects on non-iOS-26 targets (use Liquid Glass on iOS 26+).

### Splash Screen

```tsx
// app/_layout.tsx
import { SplashScreen } from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // load fonts, check auth, etc.
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  // ...
}
```

---

## 5. Expo Router

### File-based routing fundamentals

- Every file inside `app/` with a default export is a route.
- `_layout.tsx` files wrap child routes — use them for navigators (Stack, Tabs) and providers scoped to a sub-tree.
- `(group)` folders are route groups — they don't affect the URL but let you share a layout.
- `[param].tsx` is a dynamic segment. Access it via `useLocalSearchParams()`.
- `+not-found.tsx` handles unmatched routes.

### Navigation

```tsx
// Prefer typed navigation over string literals
import { router } from 'expo-router';
router.push('/(tabs)/home');
router.replace('/(auth)/login');

// Link component for declarative navigation
import { Link } from 'expo-router';
<Link href="/(tabs)/home">Go Home</Link>
```

### Layouts

- Root `_layout.tsx` must wrap the entire app in all global Context providers, configure the navigation theme, and handle splash screen logic.
- Tab layouts must use `<Tabs>` from `expo-router`. Style tab bars natively (see §9).
- Stack layouts must use `<Stack>` from `expo-router`. Configure headers via `<Stack.Screen options={{...}} />`.

### SDK 56+ import note

As of SDK 56, **do not** import from `@react-navigation/*` directly in application code. All navigation imports must come from `expo-router` entry points:

```tsx
// ✅ Correct
import { useNavigation, router } from 'expo-router';

// ❌ Wrong — will break in SDK 56+
import { useNavigation } from '@react-navigation/native';
```

---

## 6. NativeWind v4

### Configuration files

**`global.css`** (import this in root `_layout.tsx` before anything else):

```css
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "tailwindcss/utilities.css";

@layer base {
  @media (prefers-color-scheme: light) {
    :root {
      --background: 0 0% 100%;
      --foreground: 222.2 84% 4.9%;
      --card: 0 0% 100%;
      --card-foreground: 222.2 84% 4.9%;
      --primary: 221.2 83.2% 53.3%;
      --primary-foreground: 210 40% 98%;
      --muted: 210 40% 96.1%;
      --muted-foreground: 215.4 16.3% 46.9%;
      --border: 214.3 31.8% 91.4%;
      --radius: 0.5rem;
    }
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --background: 222.2 84% 4.9%;
      --foreground: 210 40% 98%;
      --card: 222.2 84% 4.9%;
      --card-foreground: 210 40% 98%;
      --primary: 217.2 91.2% 59.8%;
      --primary-foreground: 222.2 47.4% 11.2%;
      --muted: 217.2 32.6% 17.5%;
      --muted-foreground: 215 20.2% 65.1%;
      --border: 217.2 32.6% 17.5%;
      --radius: 0.5rem;
    }
  }
}
```

**`tailwind.config.ts`**:

```ts
import type { Config } from 'tailwindcss';

export default {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './hooks/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  darkMode: 'media', // use 'class' only if you need manual theme toggle
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        'card-foreground': 'hsl(var(--card-foreground))',
        primary: 'hsl(var(--primary))',
        'primary-foreground': 'hsl(var(--primary-foreground))',
        muted: 'hsl(var(--muted))',
        'muted-foreground': 'hsl(var(--muted-foreground))',
        border: 'hsl(var(--border))',
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
      },
    },
  },
  plugins: [],
} satisfies Config;
```

**`metro.config.js`**:

```js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativewind(config, {
  input: './global.css',
  inlineVariables: false,
});
```

**`babel.config.js`**:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
```

### Usage rules

- Always use `className` for styling, not inline `style` objects (except for dynamic values that can't be expressed with Tailwind utilities).
- Use CSS variables (`hsl(var(--primary))`) for all design tokens — never hard-code color hex values.
- Use `dark:` variants consistently. Never hard-code colors for a single appearance mode.
- The `cn()` utility must be used to merge conditional classes:

```ts
// lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- Use the `~` path alias for all imports (configured in `tsconfig.json`):

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "~/*": ["./*"] }
  }
}
```

---

## 7. React Native Reusables

React Native Reusables (RNR) is a **copy-into-your-project** component system (like shadcn/ui for web). Components are owned by your codebase once added.

### Adding components

```bash
npx @react-native-reusables/cli@latest add <component-name>
# e.g.:
npx @react-native-reusables/cli@latest add button
npx @react-native-reusables/cli@latest add dialog
npx @react-native-reusables/cli@latest add select
```

Components are placed in `components/ui/` by default. Do not move them.

### PortalHost requirement

Any component that uses a Portal (Dialog, Select, Dropdown Menu, Tooltip, Popover, etc.) requires `<PortalHost />` at the root:

```tsx
// app/_layout.tsx
import { PortalHost } from '@rn-primitives/portal';

export default function RootLayout() {
  return (
    <>
      <Stack />
      <PortalHost />  {/* must be outside Stack, at the very bottom */}
    </>
  );
}
```

### Customization

- Customize via `className` props — do not edit the component internals unless absolutely necessary.
- Use `cn()` when combining RNR component classes with additional utilities.
- RNR components already use your CSS variables, so color changes in `global.css` propagate automatically.
- Do not wrap RNR components in unnecessary View wrappers; they are already composable.

---

## 8. State Management — React Context API

**Only React Context API.** No external state libraries will be introduced.

### Pattern

```tsx
// contexts/AuthContext.tsx
import { createContext, useContext, useReducer, type ReactNode } from 'react';

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
};

type AuthAction =
  | { type: 'SIGN_IN'; payload: User }
  | { type: 'SIGN_OUT' };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SIGN_IN':
      return { user: action.payload, isAuthenticated: true };
    case 'SIGN_OUT':
      return { user: null, isAuthenticated: false };
    default:
      return state;
  }
}

const AuthContext = createContext<{
  state: AuthState;
  dispatch: React.Dispatch<AuthAction>;
} | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    isAuthenticated: false,
  });

  return (
    <AuthContext.Provider value={{ state, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
```

### Rules

- Always create a custom hook (e.g. `useAuth`, `useTheme`) — never consume `useContext` directly in components.
- Always throw a meaningful error when the hook is used outside its provider.
- Use `useReducer` for complex state with multiple transitions; `useState` is fine for simple toggles.
- Context providers must only be nested in `app/_layout.tsx` (root) or the appropriate sub-tree `_layout.tsx`. Never add providers inside screens.
- Do **not** store sensitive data in Context (tokens, passwords, secrets). Context is in-memory JavaScript — see §10.

---

## 9. Native UI & iOS Liquid Glass

### Core principle

Prefer native components over JavaScript-rendered equivalents. This is non-negotiable for:

- Bottom tab bars → use `expo-router`'s `<Tabs>` (backed by native tab bar controllers)
- Navigation headers → use `<Stack>` options, not custom JS headers
- Modals and sheets → use native sheet presentations via expo-router's `<Sheet>` or `<Modal>`
- Alerts → use React Native's `Alert.alert()` (native system alert)
- Date / time pickers → use `@expo/ui` `DatePicker`

### @expo/ui — Native primitives (SDK 56+)

`@expo/ui` exposes SwiftUI (iOS) and Jetpack Compose (Android) components directly. Use them for controls where the native feel matters most.

```tsx
import { Switch, Slider, Button, BottomSheet } from '@expo/ui';
// SwiftUI / Jetpack Compose-backed — no JS re-implementation
```

Universal components in `@expo/ui` work cross-platform from a single file. Platform-specific variants (`.ios.tsx` / `.android.tsx`) are only needed for genuinely divergent behaviors.

### iOS 26 Liquid Glass (`@callstack/liquid-glass`)

Liquid Glass is iOS 26's new translucent material design language. The app should adopt it where appropriate.

- Install: `npx expo install @callstack/liquid-glass`
- Requires a development build (not Expo Go) and Xcode 26+.
- Always guard with `isLiquidGlassSupported` — provide a graceful fallback for iOS < 26.

```tsx
import { LiquidGlassView, isLiquidGlassSupported } from '@callstack/liquid-glass';
import { BlurView } from 'expo-blur';

function GlassCard({ children }: { children: React.ReactNode }) {
  if (isLiquidGlassSupported) {
    return (
      <LiquidGlassView mode="regular" style={{ borderRadius: 16, padding: 16 }}>
        {children}
      </LiquidGlassView>
    );
  }

  // Fallback: BlurView for iOS < 26 and Android
  return (
    <BlurView intensity={60} tint="systemChromeMaterial" style={{ borderRadius: 16, padding: 16 }}>
      {children}
    </BlurView>
  );
}
```

**Liquid Glass do's:**
- Use on tab bars, floating cards, and hero UI surfaces.
- Match the mode to the context: `clear` for overlays, `regular` for cards and bars.
- Let it follow `system` appearance (don't force `light` or `dark`).

**Liquid Glass don'ts:**
- Don't apply it to every `<View>` — reserve it for prominent, floating surfaces.
- Don't use it on Android (it's iOS-only by design).
- Don't build Liquid Glass UI without a fallback for older iOS.

### expo-symbols (SF Symbols on iOS)

```tsx
import { SymbolView } from 'expo-symbols';

// On iOS — renders a true SF Symbol
// On Android — falls back to a bundled vector icon
<SymbolView name="heart.fill" size={24} tintColor="#FF3B30" />
```

Prefer `expo-symbols` over third-party icon sets for icons that map to SF Symbols — they scale, tint, and animate correctly at the OS level.

### expo-haptics — Tactile feedback

Add haptic feedback to all interactive actions that deserve it:

```ts
import * as Haptics from 'expo-haptics';

// Light tap (button press, toggle)
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

// Success action
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

// Warning / destructive
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
```

---

## 10. Security — Sensitive Data

> **This section is critical. Violating these rules is never acceptable.**

### What counts as sensitive

- Authentication tokens (JWT, session cookies, OAuth tokens, refresh tokens)
- API keys and secrets
- Passwords and PINs
- Biometric-derived keys
- Personal Identifiable Information (PII) that must be protected

### The only approved storage for sensitive data: `expo-secure-store`

`expo-secure-store` writes to the **iOS Keychain** and **Android EncryptedSharedPreferences** — hardware-backed, encrypted at rest.

```ts
// lib/secureStorage.ts
import * as SecureStore from 'expo-secure-store';

const KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
} as const;

export async function saveToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(KEYS.AUTH_TOKEN, token);
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.AUTH_TOKEN);
}

export async function deleteToken(): Promise<void> {
  await SecureStore.deleteItemAsync(KEYS.AUTH_TOKEN);
}

export async function saveRefreshToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(KEYS.REFRESH_TOKEN, token);
}

export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.REFRESH_TOKEN);
}

export async function clearAll(): Promise<void> {
  await SecureStore.deleteItemAsync(KEYS.AUTH_TOKEN);
  await SecureStore.deleteItemAsync(KEYS.REFRESH_TOKEN);
}
```

### Absolute prohibitions

| Prohibited location | Why |
|---|---|
| `AsyncStorage` | Unencrypted, plaintext on disk |
| React Context / component state | In-memory JS — exposed in dev tools, crash reports |
| Redux / Zustand store | Same as Context |
| `expo-constants` / `app.json` | Bundled into the binary — trivially extracted |
| `.env` files committed to git | Version-controlled secrets — catastrophic |
| `console.log` | Appears in logs, crash reporters, proxies |
| Hard-coded string literals | Visible in decompiled binary |

### Token lifecycle pattern

```tsx
// hooks/useAuth.ts
export function useAuth() {
  const { state, dispatch } = useContext(AuthContext);

  const signIn = useCallback(async (credentials: Credentials) => {
    const { token, refreshToken, user } = await api.login(credentials);
    
    // 1. Persist sensitive data in secure storage — NEVER in state
    await saveToken(token);
    await saveRefreshToken(refreshToken);
    
    // 2. Only non-sensitive user data goes into Context
    dispatch({ type: 'SIGN_IN', payload: { id: user.id, email: user.email } });
  }, [dispatch]);

  const signOut = useCallback(async () => {
    // 1. Wipe secure storage first
    await clearAll();
    
    // 2. Then clear state
    dispatch({ type: 'SIGN_OUT' });
  }, [dispatch]);

  return { state, signIn, signOut };
}
```

### Network requests — token injection

Never pass tokens as function arguments through React components. Attach them at the network layer:

```ts
// lib/api.ts
import { getToken } from './secureStorage';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = await getToken(); // read directly from Keychain

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
```

---

## 11. TypeScript

- All files must be `.ts` or `.tsx`. No `.js` / `.jsx`.
- Enable strict mode in `tsconfig.json` (`"strict": true`).
- Define explicit prop types for every component — no `any`.
- Use `type` for object shapes, `interface` when you need declaration merging (rare).
- Prefer `const` assertions and `satisfies` for config objects.
- Use Expo Router's typed routes: `href` props should use the `Href` type from `expo-router`.

---

## 12. General Code Style

### Components

- One component per file.
- File name matches component name (PascalCase for components, camelCase for hooks/utils).
- Prefer function declarations (`export default function MyScreen()`) over arrow-function defaults for route files.
- Extract any logic that isn't pure rendering into a custom hook.

### Imports order

1. React and React Native core
2. Expo SDK modules
3. Third-party libraries
4. Internal — `~/contexts/...`, `~/hooks/...`, `~/lib/...`
5. Internal — `~/components/...`
6. Types

### Async handling

- Use `async/await` — never raw `.then()` chains.
- Always wrap `SecureStore` calls and network requests in `try/catch` with meaningful error handling.
- Use `useCallback` on handlers passed to child components or used in `useEffect` dependency arrays.

### Performance

- Memoize expensive computations with `useMemo`.
- Use `useCallback` for event handlers in lists.
- For long lists use `FlashList` from `@shopify/flash-list` (not `FlatList`).
- Avoid anonymous functions in JSX renders inside lists.

### Accessibility

- Every touchable element must have an `accessibilityLabel`.
- Use `accessibilityRole` on interactive and semantic elements.
- Ensure minimum touch target of 44×44 pt (iOS HIG) / 48×48 dp (Android).
- Test with VoiceOver (iOS) and TalkBack (Android) periodically.

---

## 13. Do & Don't Cheat-Sheet

| ✅ Do | ❌ Don't |
|---|---|
| Use `expo-secure-store` for tokens and secrets | Store secrets in `AsyncStorage`, Context, or `.env` |
| Use `@expo/ui` for native controls | Re-implement native controls in JS |
| Import navigation from `expo-router` | Import from `@react-navigation/*` directly |
| Put all route files in `app/` | Put screens in `src/` or `screens/` |
| Use `npx expo install` for packages | Use bare `npm install` for Expo modules |
| Guard Liquid Glass with `isLiquidGlassSupported` | Assume Liquid Glass works on all iOS versions |
| Use `cn()` to merge Tailwind classes | String-concatenate class names |
| Use CSS variables for design tokens | Hard-code color hex values |
| Use `<PortalHost />` in root layout | Forget it and wonder why dialogs don't appear |
| Use `useReducer` for complex state machines | Nest multiple `useState` calls for related state |
| Use `expo-symbols` / SF Symbols on iOS | Use a JS icon font for icons with native equivalents |
| Provide haptic feedback on meaningful actions | Skip haptics and lose the native feel |
| `console.log` only in development, sanitize output | Log tokens, passwords, or PII anywhere |
| Use `FlashList` for long scrollable lists | Use `FlatList` without considering the performance cost |

---

## 14. Backend Architecture (Bun + Hono)

### Core Principles

- Backend runs on Bun
- Framework: Hono
- Database: Neon PostgreSQL
- ORM: Drizzle ORM
- Authentication: JWT + Refresh Tokens
- Architecture: Clean Architecture
- Validation: Zod
- No business logic inside routes
- No database access inside controllers
- All dependencies resolved through DI

---

## Backend Folder Structure

```txt
backend/
├── src/
│
├── api/
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── users.routes.ts
│   │   └── index.ts
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   └── users.controller.ts
│
├── application/
│   ├── interfaces/
│   │   ├── repositories/
│   │   └── services/
│   │
│   ├── use-cases/
│   │   ├── auth/
│   │   └── users/
│
├── domain/
│   ├── entities/
│   ├── value-objects/
│   └── errors/
│
├── infrastructure/
│   ├── db/
│   │   ├── schema/
│   │   ├── migrations/
│   │   └── client.ts
│   │
│   ├── repositories/
│   ├── services/
│   └── auth/
│
├── di/
│   └── container.ts
│
├── middleware/
│   ├── auth.ts
│   ├── logger.ts
│   └── error-handler.ts
│
├── lib/
│   ├── env.ts
│   └── constants.ts
│
└── main.ts
```

---

## Database

- PostgreSQL hosted on Neon
- Drizzle ORM only
- Never write raw SQL unless absolutely necessary
- All schema definitions belong in `infrastructure/db/schema`
- All migrations generated through Drizzle

---

## Validation

- Every request must be validated
- Use Zod schemas
- Controllers must never trust request bodies

---

## Authentication

- Access Tokens: JWT
- Refresh Tokens: Secure HTTP-only cookies
- Passwords hashed with Argon2
- Never store plaintext passwords
- Never expose refresh tokens to the mobile app

---

## API Design

- REST-first architecture
- Version APIs:

```txt
/api/v1/auth/login
/api/v1/auth/register
/api/v1/users/me
```

- Consistent response format:

```json
{
  "success": true,
  "data": {}
}
```

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required"
  }
}
```

---

## Logging

- No console.log in production
- Never log:
    - Passwords
    - Tokens
    - Refresh Tokens
    - Personal Data

---

## Mobile API Rules

- Expo app communicates only through HTTPS
- Never hardcode API URLs
- Use environment-specific configuration
- Network layer handles token injection automatically
- Screens must never manually attach authorization headers

---

## Testing

- Use Deno test runner
- Unit test use cases
- Integration test repositories
- Controllers should remain thin and easy to test

---

## Performance

- Use pagination for lists
- Avoid N+1 queries
- Select only required fields
- Use Neon connection pooling

---

## Security Checklist

- Secure Store on mobile for access tokens
- Refresh tokens never stored in React Context
- Argon2 password hashing
- Rate limiting on authentication routes
- Zod validation on all requests
- CORS configured explicitly
- HTTPS only
- No secrets in git
- No secrets in app.json
- No secrets in Expo Constants

*These instructions were last updated for Expo SDK 56, NativeWind v4, React Native Reusables (2025 CLI-based), and iOS 26 Liquid Glass support. When the SDK or libraries release major updates, revisit and revise this document accordingly.*