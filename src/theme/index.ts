import { useWindowDimensions } from 'react-native';
import { useApp } from '@/store/app';
import { dark, layout, light } from './tokens';

export * from './tokens';

export function useTheme() {
  const mode = useApp((s) => s.theme);
  return { c: mode === 'dark' ? dark : light, isDark: mode === 'dark' };
}

export function useLayout() {
  const { width } = useWindowDimensions();
  return {
    width,
    isWide: width >= 1024, // боковая навигация (планшет landscape и десктоп)
    isDesktop: width > layout.tabletMax, // ≥1280 — две колонки
    isPhone: width <= layout.phoneMax,
  };
}
