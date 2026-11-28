import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, PTSansNarrow_400Regular, PTSansNarrow_700Bold } from '@expo-google-fonts/pt-sans-narrow';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { Shell } from '@/components/Shell';
import { useTheme } from '@/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ PTSansNarrow_400Regular, PTSansNarrow_700Bold, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold });
  // Если шрифты не загрузились (нет сети) — через 2,5 с показываем интерфейс на системном шрифте: демо не должно зависнуть.
  const [timeout, setTimeoutFlag] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTimeoutFlag(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const { c, isDark } = useTheme();

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'BIRGE · AI Startify';
      document.body.style.backgroundColor = c.bg;
    }
  }, [c.bg]);

  if (!loaded && !timeout) return <View style={{ flex: 1, backgroundColor: '#141519' }} />;
  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Shell>
        <Slot />
      </Shell>
    </SafeAreaProvider>
  );
}
