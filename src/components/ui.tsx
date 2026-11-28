import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Info, type LucideIcon } from 'lucide-react-native';
import { fonts, layout, palette, radius, shadow, space, type as T, useLayout, useTheme } from '@/theme';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';

/* ---------- Text ---------- */
type TP = { children: ReactNode; style?: StyleProp<TextStyle>; color?: string; numberOfLines?: number; center?: boolean };
const mk = (base: TextStyle, muted = false) =>
  function Txt({ children, style, color, numberOfLines, center }: TP) {
    const { c } = useTheme();
    return (
      <Text numberOfLines={numberOfLines} style={[base, { color: color ?? (muted ? c.textMuted : c.text) }, center && { textAlign: 'center' }, style]}>
        {children}
      </Text>
    );
  };
export const Display = mk(T.display);
export const H1 = mk(T.h1);
export const H2 = mk(T.h2);
export const H3 = mk(T.h3);
export const Body = mk(T.body);
export const BodyStrong = mk(T.bodyStrong);
export const Small = mk(T.small, true);
export const Caption = mk(T.caption, true);
export const Stat = mk(T.stat);
export function Overline({ children, color }: { children: ReactNode; color?: string }) {
  const { c } = useTheme();
  return <Text style={[T.overline, { color: color ?? c.primary }]}>{children}</Text>;
}

/* ---------- Layout ---------- */
export function Screen({ children, scroll = true, pad = true }: { children: ReactNode; scroll?: boolean; pad?: boolean }) {
  const { c } = useTheme();
  const { isPhone } = useLayout();
  const inner = <View style={[{ width: '100%', maxWidth: layout.contentMax, alignSelf: 'center', gap: space.lg }, pad && { padding: isPhone ? space.lg : space.xxl, paddingBottom: 120 }]}>{children}</View>;
  if (!scroll) return <View style={{ flex: 1, backgroundColor: c.bg }}>{inner}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ flexGrow: 1 }}>
      {inner}
    </ScrollView>
  );
}

export function Row({ children, gap = space.sm, style, wrap, align = 'center' }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle>; wrap?: boolean; align?: ViewStyle['alignItems'] }) {
  return <View style={[{ flexDirection: 'row', alignItems: align, gap }, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>;
}

/** Адаптивная сетка: на телефоне — одна колонка. */
export function Grid({ children, cols = 2, gap = space.lg }: { children: ReactNode; cols?: number; gap?: number }) {
  const { isPhone, isWide } = useLayout();
  const n = isPhone ? 1 : isWide ? cols : Math.min(cols, 2);
  const items = Array.isArray(children) ? children.filter(Boolean) : [children];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {items.map((ch, i) => (
        <View key={i} style={{ flexGrow: 1, flexBasis: n === 1 ? '100%' : `${100 / n - 3}%`, minWidth: n === 1 ? undefined : 240 }}>
          {ch}
        </View>
      ))}
    </View>
  );
}

export function Card({ children, tone = 'default', style, onPress, accessibilityLabel }: { children: ReactNode; tone?: 'default' | 'grey' | 'primary' | 'dark' | 'soft'; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string }) {
  const { c } = useTheme();
  const bg = { default: c.surface, grey: c.surfaceAlt, primary: c.primary, dark: c.hero, soft: c.primarySoft }[tone];
  const st = [{ backgroundColor: bg, borderRadius: radius.lg, padding: space.lg, gap: space.sm }, tone === 'default' && shadow.card, tone === 'default' && { borderWidth: StyleSheet.hairlineWidth, borderColor: c.border }, style];
  if (onPress)
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [...st, (pressed || hovered) && { opacity: 0.92, transform: [{ translateY: -1 }] }]}>
        {children}
      </Pressable>
    );
  return <View style={st}>{children}</View>;
}

/* ---------- Controls ---------- */
type BV = 'primary' | 'ghost' | 'dark' | 'gold' | 'soft' | 'light';
export function Button({ label, onPress, variant = 'primary', icon: Icon, disabled, loading, small, full, accessibilityLabel }: { label: string; onPress?: () => void; variant?: BV; icon?: LucideIcon; disabled?: boolean; loading?: boolean; small?: boolean; full?: boolean; accessibilityLabel?: string }) {
  const { c } = useTheme();
  const v = {
    primary: { bg: c.primary, fg: c.onPrimary, bd: c.primary },
    ghost: { bg: 'transparent', fg: c.primary, bd: c.primary },
    dark: { bg: palette.ink900, fg: '#fff', bd: palette.ink900 },
    gold: { bg: palette.gold500, fg: palette.ink900, bd: palette.gold500 },
    soft: { bg: c.surfaceAlt, fg: c.text, bd: c.surfaceAlt },
    light: { bg: 'rgba(255,255,255,0.12)', fg: '#fff', bd: 'rgba(255,255,255,0.2)' },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        { minHeight: small ? 38 : layout.minTouch, paddingHorizontal: small ? 14 : 20, borderRadius: radius.pill, backgroundColor: v.bg, borderWidth: 1.5, borderColor: v.bd, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
        full && { alignSelf: 'stretch' },
        (disabled || loading) && { opacity: 0.5 },
        pressed && { opacity: 0.85 },
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={v.fg} /> : Icon ? <Icon size={small ? 15 : 18} color={v.fg} /> : null}
      <Text style={[T.button, { color: v.fg }, small && { fontSize: 13 }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, icon: Icon, color }: { label: string; active?: boolean; onPress?: () => void; icon?: LucideIcon; color?: string }) {
  const { c } = useTheme();
  const bg = active ? color ?? c.primary : c.surfaceAlt;
  const fg = active ? '#fff' : c.text;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!active }} onPress={onPress} style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {Icon && <Icon size={16} color={fg} />}
      <Text style={[T.caption, { color: fg, fontSize: 13, fontFamily: fonts.bodySemibold }]}>{label}</Text>
    </Pressable>
  );
}

export function Badge({ label, color, bg }: { label: string; color?: string; bg?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: bg ?? c.surfaceAlt, alignSelf: 'flex-start' }}>
      <Text style={[T.caption, { color: color ?? c.text, fontFamily: fonts.bodyBold, fontSize: 11 }]}>{label}</Text>
    </View>
  );
}

export function DemoBadge() {
  const t = useT();
  const { isDark } = useTheme();
  return (
    <View accessibilityLabel={t('demoData')} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: isDark ? 'rgba(229,174,78,0.15)' : '#FFF4DE', borderWidth: 1, borderColor: palette.gold300, alignSelf: 'flex-start' }}>
      <Text style={[T.caption, { color: isDark ? '#E5AE4E' : palette.gold700, fontFamily: fonts.bodyBold, fontSize: 11 }]}>{t('demoData')}</Text>
    </View>
  );
}

export function ProgressBar({ value, color, height = 8 }: { value: number; color?: string; height?: number }) {
  const { c } = useTheme();
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }} style={{ height, borderRadius: 99, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: '100%', backgroundColor: color ?? c.primary, borderRadius: 99 }} />
    </View>
  );
}

export function Ring({ value, size = 120, stroke = 12, color, track, children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const { c } = useTheme();
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track ?? c.surfaceAlt} strokeWidth={stroke} fill="none" />
        {value > 0 && <Circle cx={size / 2} cy={size / 2} r={r} stroke={color ?? c.primary} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${(len * Math.min(100, value)) / 100} ${len}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />}
      </Svg>
      {children}
    </View>
  );
}

export function IconCircle({ icon: Icon, color, size = 44 }: { icon: LucideIcon; color?: string; size?: number }) {
  const { c } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color ?? c.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size * 0.48} color="#fff" />
    </View>
  );
}

export function Avatar({ initials, color, size = 36 }: { initials: string; color: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' }}>
      <Text style={{ color: '#fff', fontFamily: fonts.bodyBold, fontSize: size * 0.34 }}>{initials}</Text>
    </View>
  );
}

export function SourceNote({ text, label = 'Исследование' }: { text: string; label?: string }) {
  const { c } = useTheme();
  const role = useApp((s) => s.role);
  const [open, setOpen] = useState(false);
  if (role === 'participant' && !open)
    return (
      <Pressable accessibilityRole="button" accessibilityLabel="Почему это работает" onPress={() => setOpen(true)} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: c.surfaceAlt }}>
        <Info size={16} color={c.accent} />
        <Text style={[T.caption, { color: c.text, fontFamily: fonts.bodySemibold }]}>Почему это работает</Text>
      </Pressable>
    );
  return (
    <View style={{ flexDirection: 'row', gap: 8, padding: space.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'flex-start' }}>
      <Info size={16} color={c.accent} style={{ marginTop: 2 }} />
      <Text style={[T.caption, { color: c.textMuted, flex: 1, lineHeight: 17 }]}>
        <Text style={{ fontFamily: fonts.bodyBold, color: c.accent }}>{label}: </Text>
        {text}
      </Text>
    </View>
  );
}

/** Тёмный блок с crimson-свечением — как титульные слайды AI Startify (вариант B «Founder Night»). */
export function Hero({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <View style={[{ backgroundColor: c.hero, borderRadius: radius.xl, overflow: 'hidden' }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="g1" cx="100%" cy="100%" rx="75%" ry="95%">
            <Stop offset="0" stopColor={c.heroGlow} stopOpacity="1" />
            <Stop offset="1" stopColor={c.heroGlow} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="g2" cx="0%" cy="0%" rx="55%" ry="60%">
            <Stop offset="0" stopColor="#D79A31" stopOpacity="0.16" />
            <Stop offset="1" stopColor="#D79A31" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#g1)" />
        <Rect width="100%" height="100%" fill="url(#g2)" />
      </Svg>
      <View style={{ padding: space.xl, gap: space.md }}>{children}</View>
    </View>
  );
}

export function Countdown({ to, color, size = 22 }: { to: string; color?: string; size?: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const d = Math.max(0, new Date(to).getTime() - now);
  const days = Math.floor(d / 86400000);
  const hh = String(Math.floor((d % 86400000) / 3600000)).padStart(2, '0');
  const mm = String(Math.floor((d % 3600000) / 60000)).padStart(2, '0');
  const ss = String(Math.floor((d % 60000) / 1000)).padStart(2, '0');
  const { c } = useTheme();
  return <Text style={{ fontFamily: fonts.display, fontSize: size, color: color ?? c.primary, letterSpacing: 0.5 }}>{`${days} д ${hh}:${mm}:${ss}`}</Text>;
}

/* ---------- Async states ---------- */
export function useQuery<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<{ data: T | null; loading: boolean; error: string | null }>({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((e: unknown) => alive && setState({ data: null, loading: false, error: e instanceof Error ? e.message : 'Ошибка' }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { ...state, retry: () => setTick((x) => x + 1) };
}

export function Loading({ label = 'Загружаем…' }: { label?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ padding: space.xl, alignItems: 'center', gap: space.sm }}>
      <ActivityIndicator color={c.primary} />
      <Small>{label}</Small>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card tone="soft" style={{ alignItems: 'flex-start' }}>
      <BodyStrong>Не удалось загрузить данные</BodyStrong>
      <Small>{message}. Проверьте соединение — демо-данные доступны офлайн.</Small>
      {onRetry && <Button small label="Повторить" onPress={onRetry} />}
    </Card>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <Card tone="grey" style={{ alignItems: 'flex-start' }}>
      <BodyStrong>{title}</BodyStrong>
      <Small>{text}</Small>
      {action}
    </Card>
  );
}

export function PageHeader({ overline, title, subtitle, right }: { overline: string; title: string; subtitle?: string; right?: ReactNode }) {
  const { isPhone } = useLayout();
  return (
    <View style={{ flexDirection: isPhone ? 'column' : 'row', justifyContent: 'space-between', alignItems: isPhone ? 'flex-start' : 'flex-end', gap: space.md }}>
      <View style={{ flex: isPhone ? undefined : 1, gap: 4 }}>
        <Overline>{overline}</Overline>
        <H1>{title}</H1>
        {subtitle ? <Small>{subtitle}</Small> : null}
      </View>
      {right}
    </View>
  );
}
