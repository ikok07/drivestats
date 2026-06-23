import { Redirect } from 'expo-router';
import { useAuth } from '~/contexts/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { STORAGE_KEYS } from '~/lib/constants';

export default function Index() {
  const { state } = useAuth();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE).then((val) => {
      setOnboardingDone(val === 'true');
    });
  }, []);

  if (onboardingDone === null || state.isLoading) return null;

  if (!onboardingDone) return <Redirect href="/(onboarding)" />;
  if (!state.isAuthenticated) return <Redirect href="/(auth)/login" />;
  return <Redirect href="/(tabs)/current" />;
}
