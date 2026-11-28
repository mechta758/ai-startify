import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { Printer, Scale } from 'lucide-react-native';
import { Bars, Funnel, KPI, Legend, LineChart } from '@/components/charts';
import { Badge, BodyStrong, Button, Caption, Card, Chip, DemoBadge, ErrorState, Grid, H3, Loading, Overline, PageHeader, ProgressBar, Row, Screen, Small, SourceNote, useQuery } from '@/components/ui';
import { fonts, space, type as T, useLayout, useTheme } from '@/theme';
import { BIRGE } from '@/constants/birge';
import { OPT_STUDY, SOURCES } from '@/data/demo';
import { SURVEY } from '@/data/survey';
import { api } from '@/services';

type Scn = 'pess' | 'base' | 'opt';
const SCN: { key: Scn; label: string; k: number }[] = [
  { key: 'pess', label: 'Пессимистичный', k: 0.7 },
  { key: 'base', label: 'Базовый', k: 1 },
  { key: 'opt', label: 'Оптимистичный', k: 1.3 },
];
const usd = (n: number, d = 1) => `$${n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 })}`;

// Демо-динамика метрик качества по полу за 6 месяцев пилота
const MONTHS = ['Дек', 'Янв', 'Фев', 'Мар', 'Апр', 'Май'];
const AI_SCORE = { f: [52, 57, 62, 66, 70, 73], m: [58, 60, 63, 66, 68, 70] };
const CUP_SCORE = { f: [3.1, 3.3, 3.5, 3.7, 3.9, 4.0], m: [3.4, 3.5, 3.6, 3.7, 3.8, 3.9] };
const STRONG_POOL = [24, 26, 28, 31, 33, 35]; // доля девушек в пуле сильных заявок, демо

export default function AdminDashboard() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const [scn, setScn] = useState<Scn>('base');
  const funnel = useQuery(() => api.cup.funnelByCity());
  const k = SCN.find((s) => s.key === scn)!.k;
  const b = BIRGE.funnelBase;
  const N = { reg: Math.round(b.registrations * k), proj: Math.round(b.projects * k), app: Math.round(b.applications * k), fin: Math.round(b.finalists * k) };
  const B = BIRGE.budgetUSD;
  const optInApps = Math.round(N.app * (OPT_STUDY.optIn.f / OPT_STUDY.optOut.f));
  const base = BIRGE.baselineShare;

  return (
    <Screen>
      <PageHeader
        overline="Админ AI Startify · BIRGE"
        title="Гендерный дашборд"
        subtitle={`Пилот: 6 месяцев, ${BIRGE.pilotCities.join(' и ')}. Главные KPI — доли девушек среди участников и финалистов. Пол — только в агрегатах, эксперты его не видят.`}
        right={
          <Row gap={8} wrap>
            <DemoBadge />
            {Platform.OS === 'web' && <Button small variant="soft" icon={Printer} label="Экспорт в PDF" onPress={() => typeof window !== 'undefined' && window.print()} />}
          </Row>
        }
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        <KPI label="Доля девушек · участники" value={`≥ ${BIRGE.kpi.femaleShareParticipants}%`} sub={`база по кейсу: ${base['Уральск (участники)']}–${base['Талдыкорган (участники)']}%`} color={c.primary} />
        <KPI label="Доля девушек · финалисты" value={`≥ ${BIRGE.kpi.femaleShareFinalists}%`} sub={`база по кейсу: ${base['Астана (финалисты)']}–${base['Шымкент (финалисты)']}%`} color={c.primary} />
        <KPI label={`Девушки в пуле сильных заявок (≥ ${BIRGE.strongThreshold})`} value={`${STRONG_POOL[STRONG_POOL.length - 1]}%`} sub="демо · через 6 мес. пилота" />
      </View>

      <Card tone="dark" style={{ gap: 6 }}>
        <Row gap={8}><Scale size={20} color="#E5AE4E" /><Overline color="#E5AE4E">Почему считаем доли, а не штуки</Overline></Row>
        <Text style={[T.body, { color: '#fff' }]}>
          Мест в финале фиксированное число. Поэтому доля девушек среди финалистов ≈ доля девушек среди <Text style={{ fontFamily: fonts.bodyBold }}>сильных</Text> заявок (балл по рубрике ≥ порога). BIRGE растит оба фактора: число заявок девушек (авто-заявка) и их качество (Quality Coach, peer review, Pitch Shield).
        </Text>
      </Card>

      <Row wrap gap={8}>
        <Caption>Сценарий финмодели:</Caption>
        {SCN.map((s) => <Chip key={s.key} label={s.label} active={scn === s.key} onPress={() => setScn(s.key)} />)}
        {scn !== 'base' && <Caption>(допущение: ±30% к базовому)</Caption>}
      </Row>

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.lg, alignItems: 'flex-start' }}>
        <Card style={{ flex: 1.2, alignSelf: 'stretch', gap: space.md }}>
          <Overline>Воронка девушек из каналов BIRGE · {SCN.find((s) => s.key === scn)!.label.toLowerCase()} сценарий</Overline>
          <Funnel steps={[
            { label: 'Регистрации', value: N.reg },
            { label: 'Созданные проекты', value: N.proj },
            { label: 'Заявки на Cup', value: N.app },
            { label: 'Финалистки', value: N.fin },
          ]} />
          <Caption>Воронка девушек, пришедших через каналы BIRGE (базовый сценарий финмодели: 1 469 → 315 → 95 → 19). Стоимость: {usd(B / N.reg)} на регистрацию · {usd(B / N.proj)} на проект · {usd(B / N.app)} на заявку · {usd(B / N.fin, 0)} на финалистку.</Caption>
        </Card>
        <Card style={{ flex: 1, alignSelf: 'stretch', gap: space.md }}>
          <Overline>Базовая линия · данные кейса</Overline>
          <H3>Доля девушек сейчас → цель</H3>
          <Bars groups={Object.keys(base).map((x) => x.split(' ')[0])} series={[{ name: 'девушки', color: c.female, values: Object.values(base) }]} max={50} height={190} />
          <Row wrap gap={6}>{Object.keys(base).map((x) => <Badge key={x} label={x} />)}</Row>
          <Small>Цель пилота: участницы ≥ {BIRGE.kpi.femaleShareParticipants}%, финалистки ≥ {BIRGE.kpi.femaleShareFinalists}%.</Small>
          <Caption>Источник: {SOURCES.caseSlide}</Caption>
        </Card>
      </View>

      <Card style={{ gap: space.md }}>
        <Overline>Пилотные города · воронка девушек из каналов BIRGE (демо-разбивка)</Overline>
        {funnel.loading ? <Loading /> : funnel.error ? <ErrorState message={funnel.error} onRetry={funnel.retry} /> : funnel.data ? (
          <View style={{ gap: 2 }}>
            <Row style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border }}>
              <Caption style={{ flex: 1.3 }}>Город</Caption>
              {['Регистр.', 'Проекты', 'Заявки', 'Финал'].map((h) => <Caption key={h} style={{ flex: 1, textAlign: 'right' }}>{h}</Caption>)}
            </Row>
            {funnel.data.map((r) => (
              <Row key={r.city} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border }}>
                <BodyStrong style={{ flex: 1.3 }}>{r.city}</BodyStrong>
                {([r.reg, r.proj, r.app, r.fin] as number[]).map((v, i) => (
                  <Text key={i} style={[T.small, { flex: 1, textAlign: 'right', color: c.text, fontFamily: fonts.bodySemibold }]}>{Math.round(v * k)}</Text>
                ))}
              </Row>
            ))}
            <Caption>Уральск: доля девушек среди участников сейчас {base['Уральск (участники)']}% → цель ≥ {BIRGE.kpi.femaleShareParticipants}%.</Caption>
          </View>
        ) : null}
      </Card>

      <Grid cols={2}>
        <Card style={{ gap: space.md }}>
          <Overline>A/B · заявка на Cup</Overline>
          <H3>Opt-in против opt-out</H3>
          <Bars groups={['Opt-in (сам подаёшь)', 'Opt-out (авто-заявка)']} series={[{ name: 'женщины', color: c.female, values: [OPT_STUDY.optIn.f, OPT_STUDY.optOut.f] }, { name: 'мужчины', color: c.male, values: [OPT_STUDY.optIn.m, OPT_STUDY.optOut.m] }]} />
          <Legend items={[{ label: 'женщины', color: c.female }, { label: 'мужчины', color: c.male }]} />
          <Small>Наш опрос (девушки, n = {SURVEY.female}): сама подала бы {SURVEY.optIn.pct}%, при авто-заявке осталась бы {SURVEY.optOut.pct}%. Оценка для пилота: при opt-in было бы ≈ {optInApps} заявок вместо {N.app} (× 47/75).</Small>
          <Caption>Источник: {SOURCES.pnas}</Caption>
        </Card>
        <Card style={{ gap: space.md }}>
          <Overline>Бюджет пилота</Overline>
          <Row align="flex-end" gap={8}><Text style={{ fontFamily: fonts.display, fontSize: 44, color: c.text }}>{usd(B, 0)}</Text><Small>из {usd(BIRGE.budgetLimitUSD, 0)}</Small></Row>
          <ProgressBar value={(B / BIRGE.budgetLimitUSD) * 100} height={12} />
          <Small>
            {`${usd(B, 0)} из ${usd(BIRGE.budgetLimitUSD, 0)}: внутри бюджета резерв 10% (${usd(BIRGE.reserveInsideUSD, 0)}), ещё ${usd(BIRGE.budgetLimitUSD - B, 0)} до лимита. ≈ 92% расходов в тенге: бюджет фиксируем в тенге на старте (${BIRGE.budgetKZT}).`}
          </Small>
          {[
            ['Стоимость регистрации', B / N.reg, 1],
            ['Стоимость проекта', B / N.proj, 1],
            ['Стоимость заявки', B / N.app, 1],
            ['Стоимость финалистки', B / N.fin, 0],
          ].map(([l, v, d]) => (
            <Row key={l as string} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
              <Small>{l as string}</Small>
              <BodyStrong>{usd(v as number, d as number)}</BodyStrong>
            </Row>
          ))}
        </Card>
      </Grid>

      <Card style={{ gap: space.md }}>
        <Row style={{ justifyContent: 'space-between' }} wrap>
          <View><Overline>Качество проектов · Quality Coach</Overline><H3>Средний балл по полу в динамике</H3></View>
          <Legend items={[{ label: 'девушки', color: c.female }, { label: 'юноши', color: c.male, dashed: true }]} />
        </Row>
        <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.lg }}>
          <View style={{ flex: 1 }}>
            <Caption>AI-анализ, 0–100</Caption>
            <LineChart labels={MONTHS} series={[{ name: 'девушки', color: c.female, values: AI_SCORE.f }, { name: 'юноши', color: c.male, values: AI_SCORE.m, dashed: true }]} max={100} height={200} />
          </View>
          <View style={{ flex: 1 }}>
            <Caption>Рубрика Cup, 1–5 (× 20 для шкалы)</Caption>
            <LineChart labels={MONTHS} series={[{ name: 'девушки', color: c.female, values: CUP_SCORE.f.map((x) => Math.round(x * 20)) }, { name: 'юноши', color: c.male, values: CUP_SCORE.m.map((x) => Math.round(x * 20)), dashed: true }]} max={100} height={200} />
          </View>
          <View style={{ flex: 1 }}>
            <Caption>{`Девушки в пуле сильных заявок (≥ ${BIRGE.strongThreshold}), %`}</Caption>
            <LineChart labels={MONTHS} series={[{ name: 'доля', color: c.primary, values: STRONG_POOL }]} max={50} height={200} suffix="%" />
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
          <KPI label="Проекты с 5+ интервью" value="41%" sub="цель пилота — 50%" />
          <KPI label="Проекты с прототипом" value="28%" sub="+11 п.п. к старту" />
          <KPI label="Итераций паспорта" value="2,6" sub="в среднем на проект" />
          <KPI label="Финалистки / заявки девушек" value="21%" sub="юноши: 19%" color={c.primary} />
        </View>
        <Caption>Демо-данные: целевые значения пилота. В проде — из AI-анализа и рубрики Cup через ProjectsAPI / CupAPI.</Caption>
      </Card>
      <SourceNote label="Принцип" text="Отбор остаётся анонимным, критерии — едиными. Дашборд измеряет регистрации, создание проектов, удержание, качество и выход в финал — метрики кейса." />
    </Screen>
  );
}
