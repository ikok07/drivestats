import { ActivityIndicator, Pressable, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { cn } from '~/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

type Props = {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: Variant;
  size?: Size;
  children: string;
  className?: string;
  accessibilityLabel?: string;
};

const VARIANT_STYLES = {
  primary: {
    bg: '#2FA084',
    text: '#FFFFFF',
    shadow: '#1a6052',
    shadowOpacity: 0.35,
    borderWidth: 0,
    borderColor: 'transparent',
  },
  secondary: {
    bg: '#F5F5F5',
    text: '#0A0A0A',
    shadow: '#000',
    shadowOpacity: 0.08,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  ghost: {
    bg: 'transparent',
    text: '#2FA084',
    shadow: 'transparent',
    shadowOpacity: 0,
    borderWidth: 0,
    borderColor: 'transparent',
  },
  destructive: {
    bg: '#FFF5F5',
    text: '#EF4444',
    shadow: '#EF4444',
    shadowOpacity: 0.12,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.25)',
  },
};

const SIZE_STYLES = {
  sm: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, fontSize: 13, fontWeight: '600' as const },
  md: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 16, fontSize: 15, fontWeight: '700' as const },
  lg: { paddingVertical: 16, paddingHorizontal: 24, borderRadius: 18, fontSize: 16, fontWeight: '700' as const },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'lg',
  children,
  className,
  accessibilityLabel,
}: Props) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => {
    'worklet';
    return { transform: [{ scale: scale.value }] };
  });

  const handlePress = () => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSpring(0.96, { damping: 20, stiffness: 400 }, () => {
      scale.value = withSpring(1, { damping: 20, stiffness: 400 });
    });
    onPress();
  };

  const isDisabled = disabled || loading;
  const vs = VARIANT_STYLES[variant];
  const ss = SIZE_STYLES[size];

  return (
    <AnimatedPressable
      onPress={handlePress}
      disabled={isDisabled}
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? children}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        animStyle,
        {
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          backgroundColor: vs.bg,
          borderRadius: ss.borderRadius,
          paddingVertical: ss.paddingVertical,
          paddingHorizontal: ss.paddingHorizontal,
          borderWidth: vs.borderWidth,
          borderColor: vs.borderColor,
          opacity: isDisabled ? 0.48 : 1,
          shadowColor: vs.shadow,
          shadowOffset: { width: 0, height: variant === 'primary' ? 4 : 2 },
          shadowOpacity: vs.shadowOpacity,
          shadowRadius: variant === 'primary' ? 12 : 4,
          elevation: variant === 'primary' ? 4 : 1,
        },
      ]}
    >
      {loading && (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#FFFFFF' : '#2FA084'}
        />
      )}
      <Text
        numberOfLines={1}
        style={{
          color: vs.text,
          fontSize: ss.fontSize,
          fontWeight: ss.fontWeight,
        }}
      >
        {loading ? 'Please wait…' : children}
      </Text>
    </AnimatedPressable>
  );
}
