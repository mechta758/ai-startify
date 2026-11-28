import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight, Moon, RotateCcw, Sun } from 'lucide-react-native';
import { NAV } from '@/components/nav';
import { Button, Card, Chip, H3, PageHeader, Row, Screen, Small } from '@/components/ui';
import { fonts, radius, type as T, useTheme } from '@/theme';
import { LANGS, useT } from '@/i18n';
import { useApp } from '@/store/app';

export default function More() {
  const { c, isDark } = useTheme();
  const t = useT();
  const role = useApp((s) => s.role);
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const toggle = useApp((s) => s.toggleTheme);
  const reset = useApp((s) => s.resetAll);
  return (
    <Screen>
      <PageHeader overline="BIRGE" title={t('more')} />
      <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
        {NAV[role].map((it) => {
          const Icon = it.icon;
          return (
            <Pressable key={it.href} accessibilityRole="link" onPress={() => router.push(it.href as never)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: c.border }}>
              <Icon size={20} color={c.primary} />
              <Text style={[T.bodyStrong, { color: c.text, flex: 1 }]}>{t(it.key)}</Text>
              <ChevronRight size={18} color={c.textMuted} />
            </Pressable>
          );
        })}
      </Card>
      <Card style={{ gap: 12 }}>
        <H3>Настройки</H3>
        <Row wrap gap={8}>{LANGS.map((l) => <Chip key={l.key} label={l.label} active={lang === l.key} onPress={() => setLang(l.key)} />)}</Row>
        <Row gap={8} wrap>
          <Button small variant="soft" icon={isDark ? Sun : Moon} label={isDark ? 'Светлая тема' : 'Тёмная тема'} onPress={toggle} />
          <Button small variant="ghost" icon={RotateCcw} label={t('reset')} onPress={() => { reset(); router.replace('/'); }} />
        </Row>
        <View style={{ padding: 12, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
          <Small>Все имена и проекты в прототипе — вымышленные демо-данные. Данные хранятся только на этом устройстве.</Small>
          <Text style={{ fontFamily: fonts.bodySemibold, color: c.textMuted, fontSize: 12, marginTop: 4 }}>BIRGE · Blue Chips · SDG Legion AlmaU × AI Startify, 2026</Text>
        </View>
      </Card>
    </Screen>
  );
}
