import {useSafeAreaInsets} from 'react-native-safe-area-context';

export function useScreenInsets() {
  return useSafeAreaInsets();
}

export {
  useResponsive,
  useFloatingTabBarMetrics,
  getFloatingTabBarMetrics,
} from '../utils/responsive';
