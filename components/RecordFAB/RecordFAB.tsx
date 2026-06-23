import { Pressable, View } from 'react-native';
import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

type Props = {
  isRecording: boolean;
  onPress: () => void;
};

export function RecordFAB({ isRecording, onPress }: Props) {
  const scale = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0);

  // Pulse ring when recording
  useEffect(() => {
    if (isRecording) {
      ringScale.value = withRepeat(
        withSequence(withTiming(1.6, { duration: 900 }), withTiming(1, { duration: 0 })),
        -1,
        false,
      );
      ringOpacity.value = withRepeat(
        withSequence(withTiming(0.5, { duration: 200 }), withTiming(0, { duration: 700 })),
        -1,
        false,
      );
    } else {
      ringScale.value = withTiming(1);
      ringOpacity.value = withTiming(0);
    }
  }, [isRecording]);

  const ringStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: ringScale.value }],
      opacity: ringOpacity.value,
    };
  });

  const btnStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSpring(0.92, { damping: 15, stiffness: 400 }, () => {
      scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    });
    onPress();
  };

  return (
    <View className="items-center justify-center">
      {/* Pulse ring */}
      <Animated.View
        className="absolute rounded-full"
        style={[
          {
            width: 72,
            height: 72,
            backgroundColor: isRecording ? '#EF4444' : '#2FA084',
            borderRadius: 36,
          },
          ringStyle,
        ]}
      />
      {/* Button */}
      <Animated.View style={btnStyle}>
        <Pressable
          onPress={handlePress}
          className="w-16 h-16 rounded-full items-center justify-center shadow-lg shadow-black/20"
          style={{ backgroundColor: isRecording ? '#EF4444' : '#2FA084' }}
        >
          <View
            className={isRecording ? 'w-6 h-6 bg-white rounded-md' : 'w-5 h-5 bg-white rounded-full'}
          />
        </Pressable>
      </Animated.View>
    </View>
  );
}
