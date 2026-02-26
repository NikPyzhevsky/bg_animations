import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Rect,
  RoundedRect,
  vec,
} from '@shopify/react-native-skia';
import { memo } from 'react';
import { StyleSheet } from 'react-native';

type CirclePreset = {
  alpha: number;
  blur: number;
  cx: number;
  cy: number;
  r: number;
};

type BandPreset = {
  alpha: number;
  blur: number;
  height: number;
  r: number;
  width: number;
  x: number;
  y: number;
};

type BackgroundPreset = {
  accentGlow: CirclePreset;
  band: BandPreset;
  coreGlow: CirclePreset;
  largeGlow: CirclePreset;
};

type BackgroundProps = {
  height: number;
  progress: number;
  tiltX: number;
  tiltY: number;
  width: number;
};

const PRESETS: BackgroundPreset[] = [
  {
    largeGlow: { alpha: 1, blur: 180, cx: 0.34, cy: 0.35, r: 0.4 },
    coreGlow: { alpha: 1, blur: 76, cx: 0.39, cy: 0.34, r: 0.2 },
    accentGlow: { alpha: 0.9, blur: 210, cx: 0.22, cy: 0.62, r: 0.28 },
    band: { alpha: 0, blur: 60, x: -0.15, y: 0.34, width: 1.3, height: 0.12, r: 0.08 },
  },
  {
    largeGlow: { alpha: 1, blur: 190, cx: 0.5, cy: 0.3, r: 0.5 },
    coreGlow: { alpha: 1, blur: 78, cx: 0.5, cy: 0.4, r: 0.23 },
    accentGlow: { alpha: 0.3, blur: 200, cx: 0.42, cy: 0.55, r: 0.2 },
    band: { alpha: 1, blur: 70, x: -0.12, y: 0.35, width: 1.24, height: 0.12, r: 0.08 },
  },
  {
    largeGlow: { alpha: 1, blur: 195, cx: 0.7, cy: 0.32, r: 0.42 },
    coreGlow: { alpha: 1, blur: 68, cx: 0.68, cy: 0.36, r: 0.19 },
    accentGlow: { alpha: 0.92, blur: 208, cx: 0.52, cy: 0.58, r: 0.25 },
    band: { alpha: 0, blur: 64, x: -0.12, y: 0.35, width: 1.24, height: 0.12, r: 0.08 },
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

function mixCircle(from: CirclePreset, to: CirclePreset, t: number, width: number, height: number) {
  return {
    alpha: lerp(from.alpha, to.alpha, t),
    blur: lerp(from.blur, to.blur, t),
    cx: lerp(from.cx, to.cx, t) * width,
    cy: lerp(from.cy, to.cy, t) * height,
    r: lerp(from.r, to.r, t) * width,
  };
}

function mixBand(from: BandPreset, to: BandPreset, t: number, width: number, height: number) {
  return {
    alpha: lerp(from.alpha, to.alpha, t),
    blur: lerp(from.blur, to.blur, t),
    height: lerp(from.height, to.height, t) * height,
    r: lerp(from.r, to.r, t) * height,
    width: lerp(from.width, to.width, t) * width,
    x: lerp(from.x, to.x, t) * width,
    y: lerp(from.y, to.y, t) * height,
  };
}

export const SkiaOnboardingBackground = memo(function SkiaOnboardingBackground({
  height,
  progress,
  tiltX,
  tiltY,
  width,
}: BackgroundProps) {
  const maxIndex = PRESETS.length - 1;
  const clampedProgress = clamp(progress, 0, maxIndex);
  const fromIndex = Math.floor(clampedProgress);
  const toIndex = clamp(fromIndex + 1, 0, maxIndex);
  const t = clampedProgress - fromIndex;

  const fromPreset = PRESETS[fromIndex];
  const toPreset = PRESETS[toIndex];

  const largeGlow = mixCircle(fromPreset.largeGlow, toPreset.largeGlow, t, width, height);
  const coreGlow = mixCircle(fromPreset.coreGlow, toPreset.coreGlow, t, width, height);
  const accentGlow = mixCircle(fromPreset.accentGlow, toPreset.accentGlow, t, width, height);
  const band = mixBand(fromPreset.band, toPreset.band, t, width, height);

  const largeParallaxX = tiltX * 0.5;
  const largeParallaxY = tiltY * 0.5;
  const coreParallaxX = tiltX * 1.1;
  const coreParallaxY = tiltY * 1.1;
  const accentParallaxX = tiltX * 1.4;
  const accentParallaxY = tiltY * 1.4;
  const bandParallaxX = tiltX * 0.8;
  const bandParallaxY = tiltY * 0.6;

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Rect color="#260600" x={0} y={0} width={width} height={height} />
      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, height)}
          colors={['#5A1200', '#260600']}
          positions={[0, 1]}
        />
      </Rect>

      <Group opacity={largeGlow.alpha}>
        <Circle
          cx={largeGlow.cx + largeParallaxX}
          cy={largeGlow.cy + largeParallaxY}
          r={largeGlow.r}
          color="#FF4E0A">
          <BlurMask blur={largeGlow.blur} style="normal" />
        </Circle>
      </Group>

      <Group opacity={band.alpha}>
        <RoundedRect
          x={band.x + bandParallaxX}
          y={band.y + bandParallaxY}
          width={band.width}
          height={band.height}
          r={band.r}
          color="#F6DD62">
          <BlurMask blur={band.blur} style="normal" />
        </RoundedRect>
      </Group>

      <Group opacity={accentGlow.alpha}>
        <Circle
          cx={accentGlow.cx + accentParallaxX}
          cy={accentGlow.cy + accentParallaxY}
          r={accentGlow.r}
          color="#FF5A10">
          <BlurMask blur={accentGlow.blur} style="normal" />
        </Circle>
      </Group>

      <Group opacity={coreGlow.alpha}>
        <Circle
          cx={coreGlow.cx + coreParallaxX}
          cy={coreGlow.cy + coreParallaxY}
          r={coreGlow.r}
          color="#F7E26D">
          <BlurMask blur={coreGlow.blur} style="normal" />
        </Circle>
      </Group>

      <Rect x={0} y={height * 0.45} width={width} height={height * 0.55}>
        <LinearGradient
          start={vec(0, height * 0.45)}
          end={vec(0, height)}
          colors={['#26060000', '#260600F2']}
          positions={[0, 1]}
        />
      </Rect>
    </Canvas>
  );
});
