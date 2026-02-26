import { FontAwesome } from '@expo/vector-icons';
import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { runOnJS, SensorType, useAnimatedReaction, useAnimatedSensor } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SkiaOnboardingBackground } from '@/components/onboarding/skia-onboarding-background';

type Slide = {
  description: string;
  id: string;
  title: string;
};

const SLIDES: Slide[] = [
  {
    id: '01',
    title: 'Enable Efficient\nTeamwork',
    description: 'Create a culture of clarity, creativity,\nand connection across every project.',
  },
  {
    id: '02',
    title: 'Organize Work\nWith Clarity',
    description: 'Track priorities, reduce noise,\nand keep your team focused on outcomes.',
  },
  {
    id: '03',
    title: 'Ship Faster\nTogether',
    description: 'Coordinate across design, product,\nand engineering in one clear flow.',
  },
];

type PaginationProps = {
  activeIndex: number;
  total: number;
};

function Pagination({ activeIndex, total }: PaginationProps) {
  return (
    <View style={styles.paginationRow}>
      {Array.from({ length: total }).map((_, index) => (
        <View
          key={index}
          style={[styles.paginationSegment, activeIndex === index && styles.paginationSegmentActive]}
        />
      ))}
    </View>
  );
}

type SlideItemProps = {
  activeIndex: number;
  item: Slide;
  onPrimaryPress: () => void;
  onSkipPress: () => void;
  totalSlides: number;
};

function SlideItem({ activeIndex, item, onPrimaryPress, onSkipPress, totalSlides }: SlideItemProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <Pagination activeIndex={activeIndex} total={totalSlides} />

      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeGlyph}>W</Text>
        </View>
        <Text style={styles.badgeLabel}>WORK SPACE</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>

      <View style={styles.actionContainer}>
        <Pressable onPress={onPrimaryPress} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
          <FontAwesome name="google" size={16} color="#171717" />
          <Text style={styles.primaryButtonLabel}>Continue With Google</Text>
        </Pressable>

        <Pressable
          onPress={onSkipPress}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
          <Text style={styles.secondaryButtonLabel}>{activeIndex === totalSlides - 1 ? 'Restart' : 'Skip'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export default function OnboardingScreen() {
  const { height, width } = useWindowDimensions();
  const flatListRef = useRef<FlatList<Slide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollX, setScrollX] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const lastSlide = SLIDES.length - 1;
  const rotationSensor = useAnimatedSensor(SensorType.ROTATION, { interval: 16 });

  const updateTilt = useCallback((pitch: number, roll: number) => {
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    setTilt({
      x: clamp(roll * 12, -12, 12),
      y: clamp(-pitch * 8, -8, 8),
    });
  }, []);

  useAnimatedReaction(
    () => {
      const { pitch = 0, roll = 0 } = rotationSensor.sensor.value;
      return { pitch, roll };
    },
    (value, prev) => {
      if (!prev || Math.abs(value.pitch - prev.pitch) > 0.01 || Math.abs(value.roll - prev.roll) > 0.01) {
        runOnJS(updateTilt)(value.pitch, value.roll);
      }
    },
    [updateTilt]
  );

  const scrollToIndex = useCallback((index: number) => {
    flatListRef.current?.scrollToIndex({ animated: true, index });
  }, []);

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const nextIndex = Math.round(offsetX / width);
      const safeIndex = Math.max(0, Math.min(lastSlide, nextIndex));
      setActiveIndex(safeIndex);
    },
    [lastSlide, width]
  );

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollX(event.nativeEvent.contentOffset.x);
  }, []);

  const handlePrimaryPress = useCallback(() => {
    if (activeIndex < lastSlide) {
      scrollToIndex(activeIndex + 1);
      return;
    }
    scrollToIndex(0);
  }, [activeIndex, lastSlide, scrollToIndex]);

  const handleSkipPress = useCallback(() => {
    if (activeIndex === lastSlide) {
      scrollToIndex(0);
      return;
    }
    scrollToIndex(lastSlide);
  }, [activeIndex, lastSlide, scrollToIndex]);

  return (
    <View style={styles.container}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <SkiaOnboardingBackground
          height={height}
          progress={width > 0 ? scrollX / width : 0}
          tiltX={tilt.x}
          tiltY={tilt.y}
          width={width}
        />
      </View>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        getItemLayout={(_, index) => ({ index, length: width, offset: width * index })}
        horizontal
        initialNumToRender={SLIDES.length}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={handleMomentumEnd}
        onScroll={handleScroll}
        pagingEnabled
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <View style={[styles.slide, { height, width }]}>
            <SlideItem
              activeIndex={activeIndex}
              item={item}
              onPrimaryPress={handlePrimaryPress}
              onSkipPress={handleSkipPress}
              totalSlides={SLIDES.length}
            />
          </View>
        )}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  actionContainer: {
    gap: 12,
    paddingBottom: 12,
  },
  badge: {
    alignItems: 'center',
    borderColor: 'rgba(255,255,255,0.45)',
    borderRadius: 8,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  badgeGlyph: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 14,
  },
  badgeLabel: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 14,
  },
  container: {
    backgroundColor: '#260600',
    flex: 1,
  },
  content: {
    marginTop: 'auto',
    paddingBottom: 16,
  },
  description: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 18,
    lineHeight: 24,
    marginTop: 10,
  },
  paginationRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  paginationSegment: {
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 999,
    height: 3,
    width: 72,
  },
  paginationSegmentActive: {
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.8,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 10,
    height: 50,
    justifyContent: 'center',
  },
  primaryButtonLabel: {
    color: '#171717',
    fontSize: 16,
    fontWeight: '600',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 24,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
    height: 44,
    justifyContent: 'center',
  },
  secondaryButtonLabel: {
    color: '#F3EDE8',
    fontSize: 15,
    fontWeight: '600',
  },
  slide: {
    overflow: 'hidden',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 48,
    fontWeight: '500',
    lineHeight: 54,
    marginTop: 14,
  },
});
