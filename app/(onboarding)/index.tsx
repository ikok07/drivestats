import { View, Text, Pressable, Dimensions } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { STORAGE_KEYS } from '~/lib/constants';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    badge: 'GPS Tracking',
    title: 'Track Every\nDrive',
    body: 'Automatically record your routes with precise GPS, speed data, and real-time stats.',
    emoji: '🗺️',
  },
  {
    badge: 'Live Stats',
    title: 'Monitor Your\nPerformance',
    body: 'Watch your speed, distance, and driving metrics update in real time on a live map.',
    emoji: '📊',
  },
  {
    badge: 'Drive History',
    title: 'Review Every\nJourney',
    body: 'Browse your complete drive history with detailed stats and route replays.',
    emoji: '📋',
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const goNext = () => {
    if (step < SLIDES.length - 1) {
      const next = step + 1;
      setStep(next);
      scrollRef.current?.scrollTo({ x: width * next, animated: true });
    } else {
      handleFinish();
    }
  };

  const handleFinish = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
    router.replace('/(auth)/login');
  };

  const isLast = step === SLIDES.length - 1;

  return (
    <View className="flex-1 bg-hero">
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
      >
        {SLIDES.map((slide, i) => (
          <View key={i} style={{ width }} className="flex-1 px-8 pt-28 pb-12">
            {/* Badge */}
            <Animated.View entering={FadeInDown.delay(100).springify()} className="self-start">
              <View className="border border-green/30 rounded-full px-4 py-1.5 mb-8">
                <Text className="text-green text-xs font-bold uppercase tracking-widest">
                  {slide.badge}
                </Text>
              </View>
            </Animated.View>

            {/* Emoji illustration */}
            <Animated.View entering={FadeInUp.delay(200).springify()} className="mb-10">
              <Text style={{ fontSize: 96 }}>{slide.emoji}</Text>
            </Animated.View>

            {/* Title */}
            <Animated.View entering={FadeInUp.delay(300).springify()}>
              <Text className="text-white text-5xl font-black leading-tight tracking-tight">
                {slide.title}
              </Text>
            </Animated.View>

            {/* Body */}
            <Animated.View entering={FadeInUp.delay(400).springify()} className="mt-5">
              <Text className="text-white/60 text-lg leading-relaxed">{slide.body}</Text>
            </Animated.View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom controls */}
      <View className="px-8 pb-16">
        {/* Dots */}
        <View className="flex-row gap-x-2 mb-10 justify-center">
          {SLIDES.map((_, i) => (
            <View
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step ? 'w-8 bg-green' : 'w-1.5 bg-white/20'
              }`}
            />
          ))}
        </View>

        {/* CTA Button */}
        <Pressable
          onPress={goNext}
          className="bg-green items-center justify-center rounded-2xl py-4 active:opacity-80"
        >
          <Text className="text-white text-base font-bold">
            {isLast ? 'Get Started' : 'Continue'}
          </Text>
        </Pressable>

        {/* Skip link */}
        {!isLast && (
          <Pressable onPress={handleFinish} className="items-center mt-5">
            <Text className="text-white/40 text-sm font-semibold">Skip</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
