import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ChevronDown, Moon, Play, Sun } from 'lucide-react-native';
import { fonts, palette, radius, space, type as T, useLayout, useTheme } from '@/theme';
import { LANGS, useT } from '@/i18n';
import { useApp } from '@/store/app';
import type { Role } from '@/data/types';
import { DemoBadge } from './ui';
import { NAV, ROLE_HOME, bottomNav } from './nav';
import { DemoGuide } from './DemoGuide';
import { DEMO_STEPS } from './demo-script';

export function Logo({ dark, size = 30, compact }: { dark?: boolean; size?: number; compact?: boolean }) {
  const fg = dark ? '#fff' : palette.ink900;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessibilityLabel="AI Startify Incubator">
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2.5, borderColor: dark ? palette.gold500 : palette.crimson500, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.display, fontSize: size * 0.6, color: dark ? palette.gold500 : palette.crimson500, marginTop: -2 }}>S</Text>
      </View>
      {!compact && <View>
        <Text style={{ fontFamily: 'Georgia', fontWeight: '700', fontSize: 11, letterSpacing: 1.2, color: fg, lineHeight: 12 }}>AI STARTIFY</Text>
        <Text style={{ fontFamily: 'Georgia', fontWeight: '700', fontSize: 11, letterSpacing: 1.2, color: fg, lineHeight: 12 }}>INCUBATOR</Text>
      </View>}
    </View>
  );
}

const ROLES: Role[] = ['participant', 'ambassador', 'angel', 'admin'];
/** Короткие подписи для нижней навигации на телефоне. */
/** Заголовки для хлебных крошек на страницах вне меню роли. */
const TITLES: Record<string, string> = { '/review': 'Peer review', '/onboarding': 'Регистрация', '/more': 'Ещё', '/research': 'Исследование n=22', '/admin': 'Гендерный дашборд', '/admin/mirror': 'Зеркальный тест ИИ', '/quality': 'Quality Coach', '/seed': 'Демо' };
/** Страница → роль, которой она принадлежит (прямой заход переключает роль, а не показывает чужое меню). */
function roleForPath(p: string): Role | null {
  if (p.startsWith('/admin')) return 'admin';
  if (p.startsWith('/ambassador')) return 'ambassador';
  if (['/', '/mentor', '/passport', '/quality', '/squad', '/match', '/review', '/pitch', '/onboarding'].includes(p)) return 'participant';
  return null;
}
const SHORT: Partial<Record<string, string>> = { passport: 'Паспорт', mentor: 'Ментор', dashboard: 'Дашборд', mirror: 'Зеркало', marketplace: 'Проекты', cup: 'Cup', workshops: 'Воркшопы', angels: 'Ангелицы', pitch: 'Pitch' };

function RoleSwitcher({ onDark }: { onDark?: boolean }) {
  const t = useT();
  const { c } = useTheme();
  const role = useApp((s) => s.role);
  const setRole = useApp((s) => s.setRole);
  const [open, setOpen] = useState(false);
  const { isPhone } = useLayout();
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`${t('role')}: ${t(`r_${role}`)}`} onPress={() => setOpen(true)} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: onDark ? 'rgba(255,255,255,0.12)' : c.surfaceAlt }}>
        <Text style={[T.caption, { fontFamily: fonts.bodyBold, color: onDark ? '#fff' : c.text, fontSize: 12.5 }]}>{isPhone ? t(`r_${role}`) : `${t('role')}: ${t(`r_${role}`)}`}</Text>
        <ChevronDown size={14} color={onDark ? '#fff' : c.text} />
      </Pressable>
      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.25)' }} onPress={() => setOpen(false)}>
          <View style={{ position: 'absolute', top: 64, right: 16, width: 280, backgroundColor: c.surface, borderRadius: radius.lg, padding: space.sm, gap: 2, borderWidth: 1, borderColor: c.border }}>
            <Text style={[T.overline, { color: c.textMuted, padding: space.sm }]}>Смотреть глазами роли</Text>
            {ROLES.map((r) => (
              <Pressable
                key={r}
                accessibilityRole="menuitem"
                onPress={() => {
                  setRole(r);
                  setOpen(false);
                  router.replace(ROLE_HOME[r] as never);
                }}
                style={({ hovered }: { pressed: boolean; hovered?: boolean }) => [{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md, borderRadius: radius.md }, (hovered || r === role) && { backgroundColor: c.primarySoft }]}
              >
                <Text style={[T.bodyStrong, { color: r === role ? c.primary : c.text }]}>{t(`r_${r}`)}</Text>
                {r === role && <Check size={18} color={c.primary} />}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

function LangSwitch({ compact }: { compact?: boolean }) {
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const { c } = useTheme();
  if (compact) {
    const i = LANGS.findIndex((l) => l.key === lang);
    return (
      <Pressable accessibilityRole="button" accessibilityLabel="Язык интерфейса" onPress={() => setLang(LANGS[(i + 1) % LANGS.length].key)} style={{ minWidth: 44, minHeight: 40, borderRadius: radius.pill, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[T.caption, { fontFamily: fonts.bodyBold, color: c.text }]}>{LANGS[i].label}</Text>
      </Pressable>
    );
  }
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.surfaceAlt, borderRadius: radius.pill, padding: 3 }} accessibilityLabel="Язык интерфейса">
      {LANGS.map((l) => (
        <Pressable key={l.key} accessibilityRole="button" accessibilityState={{ selected: l.key === lang }} onPress={() => setLang(l.key)} style={{ minWidth: 38, minHeight: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: l.key === lang ? c.surface : 'transparent' }}>
          <Text style={[T.caption, { fontFamily: fonts.bodyBold, color: l.key === lang ? c.primary : c.textMuted }]}>{l.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function ThemeToggle() {
  const { c, isDark } = useTheme();
  const toggle = useApp((s) => s.toggleTheme);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={isDark ? 'Светлая тема' : 'Тёмная тема'} onPress={toggle} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
      {isDark ? <Sun size={18} color={c.text} /> : <Moon size={18} color={c.text} />}
    </Pressable>
  );
}

function DemoButton({ compact }: { compact?: boolean }) {
  const t = useT();
  const start = () => {
    const s = useApp.getState();
    s.resetAll();
    useApp.getState().setDemo({ active: true, step: 0 });
    useApp.getState().setRole(DEMO_STEPS[0].role);
    router.replace(DEMO_STEPS[0].href as never);
  };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('demoMode')} onPress={start} style={{ minHeight: 40, paddingHorizontal: compact ? 12 : 16, borderRadius: radius.pill, backgroundColor: palette.gold500, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Play size={15} color={palette.ink900} fill={palette.ink900} />
      {!compact && <Text style={[T.button, { color: palette.ink900, fontSize: 13.5 }]}>{t('demoMode')}</Text>}
    </Pressable>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { c, isDark } = useTheme();
  const { isWide, isPhone } = useLayout();
  const t = useT();
  const role = useApp((s) => s.role);
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const items = NAV[role];
  const isActive = (href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(href + '/'));
  const current = items.find((i) => isActive(i.href));
  const setRole = useApp((s) => s.setRole);
  useEffect(() => {
    const need = roleForPath(path);
    if (need && need !== role) setRole(need);
  }, [path, role, setRole]);
  const crumb = TITLES[path] ?? (current ? t(current.key) : 'BIRGE');

  const header = (
    <View style={[styles.header, { backgroundColor: c.bgElevated, borderBottomColor: c.border, paddingTop: insets.top + (isPhone ? 8 : 12), paddingHorizontal: isPhone ? space.lg : space.xxl }]}>
      {isWide ? (
        <Text style={[T.small, { color: c.textMuted }]}>
          {path.startsWith('/admin') ? 'AI Startify Admin' : 'Incubator'} › <Text style={{ color: c.text, fontFamily: fonts.bodyBold }}>{crumb}</Text>
        </Text>
      ) : (
        <Logo dark={isDark} size={30} compact />
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {!isPhone && <DemoBadge />}
        {isWide ? <LangSwitch /> : <LangSwitch compact />}
        {!isPhone && <ThemeToggle />}
        <RoleSwitcher />
        <DemoButton compact={isPhone} />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: c.bg }}>
      {isWide && (
        <View style={[styles.side, { backgroundColor: palette.ink900 }]}>
          <View style={{ paddingHorizontal: 10, paddingTop: 6, paddingBottom: 18 }}>
            <Logo dark size={32} />
          </View>
          {items.map((it, i) => {
            const active = isActive(it.href);
            const Icon = it.icon;
            const firstEco = it.group === 'eco' && items[i - 1]?.group !== 'eco';
            return (
              <View key={it.href}>
                {firstEco && <Text style={[T.overline, { color: palette.gold500, marginTop: 14, marginBottom: 6, marginLeft: 12 }]}>{t('ecosystem')}</Text>}
                <Pressable accessibilityRole="link" accessibilityState={{ selected: active }} onPress={() => router.push(it.href as never)} style={({ hovered }: { pressed: boolean; hovered?: boolean }) => [styles.sideItem, active && { backgroundColor: 'rgba(167,25,63,0.45)' }, hovered && !active && { backgroundColor: 'rgba(255,255,255,0.06)' }]}>
                  <Icon size={18} color={active ? '#fff' : '#CFD0D6'} />
                  <Text style={[T.small, { color: active ? '#fff' : '#CFD0D6', fontFamily: fonts.bodySemibold }]}>{t(it.key)}</Text>
                </Pressable>
              </View>
            );
          })}
          <View style={{ flex: 1 }} />
          <View style={{ padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.05)', gap: 4 }}>
            <Text style={[T.overline, { color: palette.gold500 }]}>BIRGE · вместе</Text>
            <Text style={[T.caption, { color: '#A3A5AE' }]}>Пилот для ЦУР 5 внутри экосистемы AI Startify. Отбор остаётся анонимным, критерии — едиными.</Text>
          </View>
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        {header}
        <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
        {!isWide && (
          <View style={[styles.bottom, { backgroundColor: c.bgElevated, borderTopColor: c.border, paddingBottom: Math.max(insets.bottom, 8) }]}>
            {bottomNav(role).map((it) => {
              const active = isActive(it.href);
              const Icon = it.icon;
              return (
                <Pressable key={it.href} accessibilityRole="tab" accessibilityLabel={t(it.key)} accessibilityState={{ selected: active }} onPress={() => router.push(it.href as never)} style={styles.tab}>
                  <Icon size={22} color={active ? c.primary : c.textMuted} />
                  <Text numberOfLines={1} style={[T.caption, { fontSize: 10.5, color: active ? c.primary : c.textMuted, fontFamily: fonts.bodySemibold }]}>
                    {SHORT[it.key] ?? t(it.key)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
        <DemoGuide />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth, gap: 8, zIndex: 10 },
  side: { width: 256, paddingHorizontal: 12, paddingVertical: 18, gap: 2 },
  sideItem: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 12, borderRadius: 12 },
  bottom: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48, gap: 3, paddingHorizontal: 2 },
});
