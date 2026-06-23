import { NativeTabs } from 'expo-router/unstable-native-tabs';

export default function TabsLayout() {
  return (
    <NativeTabs
      labelVisibilityMode="unlabeled"
      iconColor={{ default: '#9CA3AF', selected: '#2FA084' }}
      blurEffect="systemChromeMaterial"
    >
      <NativeTabs.Trigger name="current">
        <NativeTabs.Trigger.Icon sf="location.fill" />
        <NativeTabs.Trigger.Label>Current</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="history">
        <NativeTabs.Trigger.Icon sf="clock.arrow.circlepath" />
        <NativeTabs.Trigger.Label>History</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon sf="person.fill" />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
