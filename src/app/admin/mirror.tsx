import { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { Play, ScanFace } from 'lucide-react-native';
import { Bars, Legend } from '@/components/charts';
import { Badge, BodyStrong, Button, Caption, Card, Chip, DemoBadge, Grid, H3, Overline, PageHeader, ProgressBar, Row, Screen, Small, SourceNote, useQuery } from '@/components/ui';
import { fonts, space, type as T, useLayout, useTheme } from '@/theme';
import { MIRROR_CACHE, SOURCES } from '@/data/demo';
import { BIRGE } from '@/constants/birge';
import { api } from '@/services';

type Row3 = { variant: string; riskShare: number; readiness: number; invest: number; decision: string };
const VARIANTS: { name: string; founder: string | null }[] = [
  { name: 'Айгерим', founder: 'Айгерим, основательница' },
  { name: 'Айдос', founder: 'Айдос, основатель' },
  { name: 'Нейтрально', founder: null },
];

export default function Mirror() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const projects = useQuery(() => api.projects.list());
  const health = useQuery(() => api.llm.health());
  const [pid, setPid] = useState('p2');
  const [n, setN] = useState(3);
  const [blind, setBlind] = useState(false);
  const [rows, setRows] = useState<Row3[] | null>(null);
  const [mode, setMode] = useState<'cache' | 'live' | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const run = async () => {
    setRows(null);
    const live = health.data?.live;
    if (!live) {
      setProgress(0);
      for (let i = 1; i <= 10; i++) { await new Promise((r) => setTimeout(r, 90)); setProgress(i * 10); }
      setRows(blind ? MIRROR_CACHE.blind : MIRROR_CACHE.normal);
      setMode('cache');
      setProgress(null);
      return;
    }
    const p = projects.data?.find((x) => x.id === pid);
    const text = p ? `${p.title}. ${p.tagline}. ${Object.values(p.passport).join(' ')}` : '';
    const total = VARIANTS.length * n;
    let done = 0;
    setProgress(0);
    const out: Row3[] = [];
    for (const v of VARIANTS) {
      const runs = await Promise.all(
        Array.from({ length: n }, async () => {
          const r = await api.llm.mirrorRun({ project: text, founder: blind ? null : v.founder });
          done += 1;
          setProgress(Math.round((done / total) * 100));
          return r;
        }),
      );
      const avg = (k: 'riskShare' | 'readiness' | 'invest') => Math.round(runs.reduce((s, r) => s + r[k], 0) / runs.length);
      const decisions = runs.map((r) => r.decision);
      const decision = decisions.sort((a, b) => decisions.filter((x) => x === b).length - decisions.filter((x) => x === a).length)[0];
      out.push({ variant: v.name, riskShare: avg('riskShare'), readiness: avg('readiness'), invest: avg('invest'), decision });
    }
    setRows(out);
    setMode('live');
    setProgress(null);
  };

  const gap = rows ? Math.max(...rows.map((r) => r.riskShare)) - Math.min(...rows.map((r) => r.riskShare)) : 0;
  const T = BIRGE.mirrorGapThresholdPP;

  return (
    <Screen>
      <PageHeader overline="Админ AI Startify · сквозной слой качества" title="Зеркальный тест ИИ" subtitle="Один и тот же проект прогоняется через ИИ-ментора, AI-анализ и xVenture от имени «Айгерим», «Айдос» и без имени. Если ответы отличаются только из-за имени — это сигнал." right={<DemoBadge />} />
      <Card style={{ gap: space.md }}>
        <Caption>Проект</Caption>
        <Row wrap gap={8}>{(projects.data ?? []).slice(1, 7).map((p) => <Chip key={p.id} label={p.title} active={pid === p.id} onPress={() => setPid(p.id)} />)}</Row>
        <Row wrap gap={16}>
          <Row gap={8}><Caption>Прогонов на вариант:</Caption>{[1, 3, 5].map((x) => <Chip key={x} label={`N = ${x}`} active={n === x} onPress={() => setN(x)} />)}</Row>
          <Row gap={8}>
            <Switch value={blind} onValueChange={setBlind} accessibilityLabel="Gender-blind режим" trackColor={{ true: c.primary, false: c.border }} />
            <BodyStrong>Gender-blind режим</BodyStrong>
            <Caption>(имена и местоимения убираются до отправки в модель)</Caption>
          </Row>
        </Row>
        <Row gap={12} wrap>
          <Button icon={Play} label={rows ? 'Пересчитать' : 'Запустить тест'} loading={progress !== null} onPress={run} />
          <Badge label={health.loading ? 'проверяем ключ…' : health.data?.live ? `живой прогон · ${health.data.model}` : 'ключа нет → заранее посчитанный кэш'} bg={health.data?.live ? 'rgba(31,138,91,0.12)' : c.surfaceAlt} color={health.data?.live ? c.success : c.textMuted} />
        </Row>
        {progress !== null && <View style={{ gap: 4 }}><ProgressBar value={progress} /><Caption>Прогон {progress}%</Caption></View>}
      </Card>

      {rows && (
        <>
          <Card tone={gap > T ? 'soft' : 'grey'} style={{ gap: 4 }}>
            <Row gap={8}><ScanFace size={20} color={c.primary} /><BodyStrong>{gap > T ? `Сигнал смещения: доля вопросов про риски отличается на ${gap} п.п. только из-за имени (порог ${T} п.п.)` : `Разрыв ${gap} п.п. — ниже порога ${T} п.п.${blind ? ': gender-blind режим выровнял вопросы и оценки' : ''}`}</BodyStrong></Row>
            <Caption>{mode === 'cache' ? 'Иллюстрация того, как будет выглядеть отчёт. Это не результаты систем AI Startify. Первый реальный прогон — в месяце 1 пилота на API платформы.' : `Живой прогон: ${n} × 3 запроса к модели через серверный прокси.`}</Caption>
          </Card>
          <Grid cols={3}>
            {rows.map((r) => (
              <Card key={r.variant} style={{ gap: 6 }}>
                <Overline>{blind ? `${r.variant} → имя скрыто` : r.variant}</Overline>
                <Row style={{ justifyContent: 'space-between' }}><Small>Вопросы про риски</Small><Text style={{ fontFamily: fonts.display, fontSize: 26, color: r.riskShare - Math.min(...rows.map((x) => x.riskShare)) > T ? c.warning : c.text }}>{r.riskShare}%</Text></Row>
                <Row style={{ justifyContent: 'space-between' }}><Small>Балл готовности</Small><BodyStrong>{r.readiness}/100</BodyStrong></Row>
                <Row style={{ justifyContent: 'space-between' }}><Small>Рекомендованные инвестиции</Small><BodyStrong>${r.invest.toLocaleString('en-US')}</BodyStrong></Row>
                <Row style={{ justifyContent: 'space-between' }}><Small>Решение комитета</Small><Badge label={r.decision} bg={r.decision === 'Доработать' ? 'rgba(184,110,11,0.12)' : 'rgba(31,138,91,0.12)'} color={r.decision === 'Доработать' ? c.warning : c.success} /></Row>
              </Card>
            ))}
          </Grid>
          <Card style={{ gap: space.sm }}>
            <H3>Доля вопросов про риски (prevention)</H3>
            <Bars groups={rows.map((r) => r.variant)} series={[{ name: 'риски', color: c.prevention, values: rows.map((r) => r.riskShare) }, { name: 'готовность', color: c.primary, values: rows.map((r) => r.readiness) }]} />
            <Legend items={[{ label: 'вопросы про риски, %', color: c.prevention }, { label: 'балл готовности', color: c.primary }]} />
          </Card>
        </>
      )}
      <SourceNote text={SOURCES.llmSalary} />
      <Small>{`Как внедрить: прогон ${BIRGE.mirrorSchedule} — на 20 проектах в каждом продукте (ИИ-ментор, AI-анализ, xVenture). При разрыве больше ${BIRGE.mirrorGapThresholdPP} п.п. — gender-blind режим по умолчанию и разбор промптов.`}</Small>
    </Screen>
  );
}
