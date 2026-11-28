import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { CalendarPlus, Radio, Wallet } from 'lucide-react-native';
import { KPI } from '@/components/charts';
import { Field } from '@/components/form';
import { Avatar, Badge, BodyStrong, Button, Caption, Card, Chip, DemoBadge, H3, Overline, PageHeader, Row, Screen, Small } from '@/components/ui';
import { fonts, palette, space, type as T, useLayout, useTheme } from '@/theme';
import { AMBASSADORS } from '@/data/demo';
import { useApp } from '@/store/app';

const FACULTIES = ['Педагогический', 'Филологический', 'Медицинский', 'Экономический', 'Дизайн', 'Юридический'];
const PER_WORKSHOP = 15000;
const PER_PROJECT = 1000;
const fmt = (n: number) => `${n.toLocaleString('ru-RU')} ₸`;

export default function Ambassador() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const amb = AMBASSADORS[0];
  const workshops = useApp((s) => s.workshops).filter((w) => w.ambassadorId === amb.id);
  const add = useApp((s) => s.addWorkshop);
  const bump = useApp((s) => s.bumpWorkshop);
  const [uni, setUni] = useState(amb.university);
  const [fac, setFac] = useState('Педагогический');
  const [date, setDate] = useState('2026-12-03');
  const live = workshops.find((w) => w.live);

  useEffect(() => {
    if (!live) return;
    const i = setInterval(() => bump(live.id, 1 + Math.round(Math.random()), Math.random() < 0.3 ? 1 : 0), 1800);
    return () => clearInterval(i);
  }, [live?.id, bump, live]);

  const create = () => {
    const code = `${uni.split(' ')[0].toUpperCase()}-${fac.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`;
    workshops.forEach((w) => w.live && useApp.setState((s) => ({ workshops: s.workshops.map((x) => (x.id === w.id ? { ...x, live: false } : x)) })));
    add({ id: `w${Date.now()}`, ambassadorId: amb.id, university: uni, faculty: fac, date, code, registrations: 0, projects: 0, live: true });
  };

  const regs = workshops.reduce((n, w) => n + w.registrations, 0);
  const projects = workshops.reduce((n, w) => n + w.projects, 0);
  const payout = workshops.length * PER_WORKSHOP + projects * PER_PROJECT;
  const origin = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : 'https://birge-aistartify.vercel.app';

  return (
    <Screen>
      <PageHeader overline="AI Startify Ambassadors" title="Воркшопы на не-IT факультетах" subtitle="Амбассадорка проводит 90-минутный воркшоп «Твоя профессия → твой стартап», участницы регистрируются по QR с меткой факультета." right={<Row gap={8}><DemoBadge /><Row gap={8}><Avatar initials={amb.initials} color={palette.crimson500} /><View><BodyStrong>{amb.name}</BodyStrong><Caption>{amb.university}</Caption></View></Row></Row>} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        <KPI label="Воркшопы" value={String(workshops.length)} />
        <KPI label="Регистрации" value={String(regs)} />
        <KPI label="Созданные проекты" value={String(projects)} sub={`конверсия ${regs ? Math.round((projects / regs) * 100) : 0}%`} />
        <KPI label="Начислено" value={fmt(payout)} sub={`${fmt(PER_WORKSHOP)} за воркшоп + ${fmt(PER_PROJECT)} за проект`} color={c.primary} />
      </View>

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.lg, alignItems: 'flex-start' }}>
        <Card style={{ flex: 1, alignSelf: 'stretch', gap: space.md }}>
          <Row gap={8}><CalendarPlus size={20} color={c.primary} /><H3>Новый воркшоп</H3></Row>
          <Field label="Вуз" value={uni} onChangeText={setUni} />
          <Caption>Факультет</Caption>
          <Row wrap gap={8}>{FACULTIES.map((f) => <Chip key={f} label={f} active={fac === f} onPress={() => setFac(f)} />)}</Row>
          <Field label="Дата" value={date} onChangeText={setDate} />
          <Button label="Создать воркшоп и QR" icon={Radio} onPress={create} />
        </Card>

        <Card style={{ width: isWide ? 440 : undefined, alignSelf: 'stretch', gap: space.md, alignItems: 'center' }}>
          {live ? (
            <>
              <Badge label="● идёт сейчас" bg="rgba(198,47,59,0.12)" color={c.danger} />
              <H3>{live.university} · {live.faculty}</H3>
              <View style={{ padding: 12, backgroundColor: '#fff', borderRadius: 16 }} accessibilityLabel="QR-код регистрации на воркшоп">
                <QRCode value={`${origin}/onboarding?ws=${live.code}`} size={180} color={palette.ink900} />
              </View>
              <Caption>Метка: {live.code}</Caption>
              <Row gap={space.xl}>
                <View style={{ alignItems: 'center' }}><Text style={{ fontFamily: fonts.display, fontSize: 44, color: c.primary }}>{live.registrations}</Text><Caption>регистраций</Caption></View>
                <View style={{ alignItems: 'center' }}><Text style={{ fontFamily: fonts.display, fontSize: 44, color: c.text }}>{live.projects}</Text><Caption>проектов</Caption></View>
              </Row>
              <Small center>Цифры обновляются в реальном времени (демо-симуляция).</Small>
            </>
          ) : (
            <>
              <Overline>QR появится здесь</Overline>
              <Small center>Создай воркшоп — получишь QR с меткой факультета и увидишь регистрации в реальном времени.</Small>
            </>
          )}
        </Card>
      </View>

      <Card style={{ gap: 4 }}>
        <Row gap={8}><Wallet size={18} color={c.primary} /><H3>Мои воркшопы</H3></Row>
        {workshops.map((w) => (
          <Row key={w.id} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.border, justifyContent: 'space-between' }} wrap>
            <View style={{ flex: 1, minWidth: 200 }}><BodyStrong>{w.university} · {w.faculty}</BodyStrong><Caption>{w.date} · {w.code}</Caption></View>
            <Text style={[T.small, { color: c.text }]}>{w.registrations} рег. · {w.projects} проектов · <Text style={{ fontFamily: fonts.bodyBold, color: c.primary }}>{fmt(PER_WORKSHOP + w.projects * PER_PROJECT)}</Text></Text>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
