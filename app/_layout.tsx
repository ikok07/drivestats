import '~/global.css';
import '../tasks/locationTask';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '~/contexts/AuthContext';
import { SessionProvider } from '~/contexts/SessionContext';
import { StatusBar } from 'expo-status-bar';

// Suppress strict-mode "reading .value during render" noise
configureReanimatedLogger({ level: ReanimatedLogLevel.warn, strict: false });

SplashScreen.preventAutoHideAsync();

function RootLayoutInner() {
  const { checkAuth, state } = useAuth();

  useEffect(() => {
    checkAuth().finally(() => SplashScreen.hideAsync());
  }, []);

  if (state.isLoading) return null;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <SessionProvider>
          <StatusBar style="auto" />
          <RootLayoutInner />
        </SessionProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
