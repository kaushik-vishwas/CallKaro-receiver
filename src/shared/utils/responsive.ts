import {useMemo} from 'react';
import {useWindowDimensions} from 'react-native';

/** Design reference width (iPhone 14 / common Figma frame). */
const BASE_WIDTH = 390;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Linear scale from design width. */
export function scale(size: number, width: number): number {
  return (width / BASE_WIDTH) * size;
}

/** Softer scale so text/icons don't grow/shrink too aggressively. */
export function moderateScale(
  size: number,
  width: number,
  factor = 0.4,
): number {
  return size + (scale(size, width) - size) * factor;
}

export type FloatingTabBarMetrics = {
  sideGap: number;
  bottomGap: number;
  barPaddingX: number;
  barPaddingY: number;
  tabPaddingY: number;
  iconSize: number;
  labelSize: number;
  barRadius: number;
  tabRadius: number;
  barMinHeight: number;
  /** Suggested scroll bottom padding above the floating bar. */
  contentBottomPad: number;
  isCompact: boolean;
  isWide: boolean;
};

export function getFloatingTabBarMetrics(
  width: number,
  bottomInset: number,
): FloatingTabBarMetrics {
  const isCompact = width < 360;
  const isWide = width >= 420;

  const sideGap = clamp(scale(16, width), 10, 24);
  const bottomGap = clamp(scale(10, width), 8, 16);
  const barPaddingX = clamp(moderateScale(6, width), 4, 10);
  const barPaddingY = clamp(moderateScale(6, width), 4, 10);
  const tabPaddingY = clamp(moderateScale(8, width), 6, 12);
  const iconSize = clamp(moderateScale(24, width), 22, 28);
  const labelSize = isCompact
    ? 9
    : clamp(moderateScale(10, width), 9, 12);
  const barRadius = clamp(moderateScale(28, width), 22, 32);
  const tabRadius = clamp(moderateScale(20, width), 16, 24);
  const barMinHeight = clamp(moderateScale(58, width), 52, 68);

  const contentBottomPad =
    Math.max(bottomInset, 6) +
    bottomGap +
    barMinHeight +
    barPaddingY * 2 +
    12;

  return {
    sideGap,
    bottomGap,
    barPaddingX,
    barPaddingY,
    tabPaddingY,
    iconSize,
    labelSize,
    barRadius,
    tabRadius,
    barMinHeight,
    contentBottomPad,
    isCompact,
    isWide,
  };
}

export function useResponsive() {
  const {width, height} = useWindowDimensions();

  return useMemo(() => {
    const shortest = Math.min(width, height);
    const longest = Math.max(width, height);
    return {
      width,
      height,
      shortest,
      longest,
      isCompact: width < 360,
      isWide: width >= 420,
      isTablet: shortest >= 600,
      scale: (size: number) => scale(size, width),
      ms: (size: number, factor?: number) =>
        moderateScale(size, width, factor),
      clamp,
    };
  }, [width, height]);
}

export function useFloatingTabBarMetrics(bottomInset: number) {
  const {width} = useWindowDimensions();
  return useMemo(
    () => getFloatingTabBarMetrics(width, bottomInset),
    [width, bottomInset],
  );
}
