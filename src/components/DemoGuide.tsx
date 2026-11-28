import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react-native';
import { fonts, palette, radius, shadow, space, type as T, useLayout } from '@/theme';
import { useApp } from '@/store/app';
import { DEMO_STEPS } from './demo-script';

/** Плавающая панель «Демо-режим»: ведёт по сценарию питча и умеет сбрасывать данные. */
export function DemoGuide() {
  const demo = useApp((s) => s.demo);
  const setDemo = useApp((s) => s.setDemo);
  const setRole = useApp((s) => s.setRole);
  const { isWide } = useLayout();
  if (!demo.active) return null;
  const step = DEMO_STEPS[demo.step];
  const go = (i: number) => {
    const s = DEMO_STEPS[i];
    setDemo({ step: i });
    s.prepare?.();
    setRole(s.role);
    router.replace(s.href as never);
  };
  const btn = { width: 44, height: 44, borderRadius: 22, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: 'rgba(255,255,255,0.1)' };
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: isWide ? undefined : 12, right: isWide ? 24 : 12, bottom: isWide ? 24 : 84, width: isWide ? 380 : undefined, zIndex: 50 }}
    >
      <View style={[{ backgroundColor: palette.ink900, borderRadius: radius.lg, padding: space.lg, gap: 8, borderWidth: 1, borderColor: 'rgba(215,154,49,0.5)' }, shadow.raised]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[T.overline, { color: palette.gold500 }]}>Демо-режим · шаг {demo.step + 1} / {DEMO_STEPS.length}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Закрыть демо-режим" onPress={() => setDemo({ active: false })} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
            <X size={18} color="#CFD0D6" />
          </Pressable>
        </View>
        <Text style={{ fontFamily: fonts.display, fontSize: 22, color: '#fff' }}>{step.title}</Text>
        <Text style={[T.small, { color: '#CFD0D6' }]}>{step.say}</Text>
        <Text style={[T.caption, { color: palette.gold300, fontFamily: fonts.bodySemibold }]}>Что доказывает: {step.proof}</Text>
        <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
          {DEMO_STEPS.map((_, i) => (
            <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= demo.step ? palette.gold500 : 'rgba(255,255,255,0.15)' }} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Сбросить демо-данные" onPress={() => { useApp.getState().resetAll(); setDemo({ active: true, step: 0 }); go(0); }} style={btn}>
            <RotateCcw size={18} color="#fff" />
          </Pressable>
          <View style={{ flex: 1 }} />
          <Pressable accessibilityRole="button" accessibilityLabel="Предыдущий шаг" disabled={demo.step === 0} onPress={() => go(demo.step - 1)} style={[btn, demo.step === 0 && { opacity: 0.4 }]}>
            <ChevronLeft size={20} color="#fff" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Следующий шаг"
            onPress={() => (demo.step < DEMO_STEPS.length - 1 ? go(demo.step + 1) : setDemo({ active: false }))}
            style={{ minHeight: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: palette.gold500, flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <Text style={[T.button, { color: palette.ink900 }]}>{demo.step < DEMO_STEPS.length - 1 ? 'Далее' : 'Готово'}</Text>
            <ChevronRight size={18} color={palette.ink900} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
