import { View, Text } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, { useAnimatedProps, withSpring } from 'react-native-reanimated';
import { useEffect } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import { SVG_COLORS } from '~/lib/constants';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SIZE = 220;
const STROKE = 16;
const R = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = Math.PI * R; // half circle
const MAX_SPEED = 200;

type Props = { speedKmh: number };

export function Speedometer({ speedKmh }: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withSpring(Math.min(speedKmh / MAX_SPEED, 1), { damping: 20, stiffness: 100 });
  }, [speedKmh]);

  const animatedProps = useAnimatedProps(() => {
    'worklet';
    const len = progress.value * CIRCUMFERENCE;
    return {
      strokeDashoffset: CIRCUMFERENCE - len,
    };
  });

  const cx = SIZE / 2;
  const cy = SIZE / 2;

  // Arc path: left to right across bottom half (inverted U shape)
  const arcPath = `M ${STROKE / 2} ${cy} A ${R} ${R} 0 0 1 ${SIZE - STROKE / 2} ${cy}`;

  return (
    <View className="items-center">
      <Svg width={SIZE} height={SIZE / 2 + 24}>
        {/* Track */}
        <Path
          d={arcPath}
          fill="none"
          stroke={SVG_COLORS.track}
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        {/* Active fill */}
        <AnimatedPath
          d={arcPath}
          fill="none"
          stroke={SVG_COLORS.active}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          animatedProps={animatedProps}
        />
      </Svg>
      <View className="absolute bottom-0 items-center w-full">
        <Text className="text-6xl font-black text-foreground tracking-tighter">
          {Math.round(speedKmh)}
        </Text>
        <Text className="text-sm font-semibold text-muted uppercase tracking-widest">km/h</Text>
      </View>
    </View>
  );
}
