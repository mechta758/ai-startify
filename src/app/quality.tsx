import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Bot, CheckCircle2, Gem, Save, Sparkles, Target, TrendingUp, Users } from 'lucide-react-native';
import { LineChart } from '@/components/charts';
import { useEvidence } from '@/components/passport-shared';
import { Badge, BodyStrong, Button, Caption, Card, DemoBadge, Grid, H3, Overline, PageHeader, ProgressBar, Row, Screen, Small, SourceNote } from '@/components/ui';
import { fonts, palette, space, type as T, useLayout, useTheme } from '@/theme';
import { useApp, useMyProject } from '@/store/app';
import { CRITERIA, nextAction, scorePassport, total, type FeedbackSource } from '@/store/quality';

const SRC: Record<FeedbackSource, { label: string; icon: typeof Bot }> = {
  ai: { label: 'ИИ', icon: Bot },
  peer: { label: 'peer review', icon: Users },
  angel: { label: 'бизнес-ангелица', icon: Gem },
};

export default function Quality() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const project = useMyProject();
  const ev = useEvidence();
  const q = useApp((s) => s.quality);
  const role = useApp((s) => s.role);
  const saveVersion = useApp((s) => s.saveVersion);
  const addFeedback = useApp((s) => s.addFeedback);
  const confirm = useApp((s) => s.confirmFeedback);
  const seed = useApp((s) => s.seedQualityDemo);
  const cs = scorePassport(project.passport, ev);
  const score = total(cs);
  const na = nextAction(cs, ev);
  const versions = q.versions;
  const last = versions[versions.length - 1];
  const grew = versions.length >= 2 ? versions[versions.length - 1].score - versions[0].score : 0;
  const srcColor: Record<FeedbackSource, string> = { ai: c.info, peer: c.success, angel: c.accent };

  return (
    <Screen>
      <PageHeader
        overline="Startup Passport · AI-анализ"
        title="Quality Coach"
        subtitle="Цель — не больше заявок, а сильнее проекты. Оценка в формате рубрики Cup (демо; в проде — официальная рубрика через CupAPI.rubric(), единая для экспертов и peer review), одно конкретное действие и рост от версии к версии."
        right={<Row gap={8} wrap><DemoBadge /><Button small variant="soft" icon={TrendingUp} label="Демо: рост 54 → 81" onPress={seed} /></Row>}
      />

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.lg, alignItems: 'flex-start' }}>
        <Card style={{ flex: 1, alignSelf: 'stretch', gap: space.md }}>
          <Row style={{ justifyContent: 'space-between' }} align="flex-end">
            <View>
              <Overline>Текущая версия · формат рубрики Cup (демо)</Overline>
              <Text style={{ fontFamily: fonts.display, fontSize: 56, color: c.primary, lineHeight: 58 }}>{score}<Text style={[T.body, { color: c.textMuted }]}> / 100</Text></Text>
            </View>
            {last && score !== last.score ? <Badge label={`v${last.v}: ${last.score} → сейчас ${score}`} /> : null}
          </Row>
          {cs.map((x) => (
            <View key={x.key} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}><BodyStrong>{x.label}</BodyStrong><Text style={{ fontFamily: fonts.display, fontSize: 18, color: x.score < 10 ? c.warning : c.text }}>{x.score}/20</Text></Row>
              <ProgressBar value={(x.score / 20) * 100} color={x.score < 10 ? c.warning : c.primary} />
              <Small>{x.why}</Small>
            </View>
          ))}
          <Button variant="ghost" icon={Save} label="Сохранить как новую версию" onPress={() => saveVersion({ score, breakdown: Object.fromEntries(cs.map((x) => [x.key, x.score])) as never, changes: ['Ручное сохранение версии'], mechanic: 'Самостоятельная доработка' })} />
        </Card>

        <View style={{ width: isWide ? 420 : undefined, alignSelf: 'stretch', gap: space.lg }}>
          <Card style={{ gap: space.md }}>
            <Row gap={8}><Target size={20} color={c.primary} /><BodyStrong>3 слабых места → 1 действие</BodyStrong></Row>
            <Row wrap gap={6}>{na.weak.map((w) => <Badge key={w.key} label={`${w.label} · ${w.score}/20`} bg={c.primarySoft} color={c.primary} />)}</Row>
            <Card tone="dark" style={{ gap: 8 }}>
              <Overline color={palette.gold500}>Следующее действие</Overline>
              <Text style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 25, color: '#fff' }}>{na.action}</Text>
              {na.detail.map((d, i) => (
                <Text key={i} style={[T.small, { color: '#CFD0D6' }]}>{na.detail.length > 2 ? `${i + 1}. ` : '• '}{d}</Text>
              ))}
            </Card>
            <Caption>Мы сознательно даём одно действие, а не список советов: так его чаще доводят до конца.</Caption>
          </Card>
        </View>
      </View>

      <Card style={{ gap: space.md }}>
        <Row style={{ justifyContent: 'space-between' }} wrap>
          <View><Overline>Версии паспорта</Overline><H3>{versions.length ? `Рост: ${versions[0].score} → ${versions[versions.length - 1].score} (+${grew}) за ${versions.length} итерации` : 'Пока нет сохранённых версий'}</H3></View>
        </Row>
        {versions.length ? (
          <>
            <LineChart labels={versions.map((v) => `v${v.v}`)} series={[{ name: 'Балл по рубрике', color: c.primary, values: versions.map((v) => v.score) }]} height={210} />
            <Grid cols={3}>
              {versions.map((v, i) => (
                <Card key={v.v} tone="grey" style={{ gap: 6 }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <BodyStrong>v{v.v} · {v.date}</BodyStrong>
                    <Text style={{ fontFamily: fonts.display, fontSize: 22, color: c.primary }}>{v.score}{i > 0 ? <Text style={[T.caption, { color: c.success }]}>{`  +${v.score - versions[i - 1].score}`}</Text> : null}</Text>
                  </Row>
                  <Badge label={`Механика: ${v.mechanic}`} bg={c.primarySoft} color={c.primary} />
                  {v.changes.map((ch) => <Small key={ch}>• {ch}</Small>)}
                  {i > 0 && (
                    <Caption>
                      Изменилось: {CRITERIA.filter((cr) => v.breakdown[cr.key] !== versions[i - 1].breakdown[cr.key]).map((cr) => `${cr.label} ${versions[i - 1].breakdown[cr.key]}→${v.breakdown[cr.key]}`).join(', ')}
                    </Caption>
                  )}
                </Card>
              ))}
            </Grid>
          </>
        ) : (
          <Small>Сохрани первую версию или нажми «Демо: рост 54 → 81», чтобы увидеть, как проект Айгерим вырос за 3 итерации.</Small>
        )}
      </Card>

      <Card style={{ gap: space.md }}>
        <Row style={{ justifyContent: 'space-between' }} wrap>
          <View><Overline>Обратная связь</Overline><H3>Откуда пришёл каждый совет</H3></View>
          <Button small variant="soft" icon={Sparkles} label="Запросить совет ИИ" onPress={() => addFeedback({ id: `ai-${Date.now()}`, source: 'ai', author: 'AI-анализ', text: na.action, status: 'pending' })} />
        </Row>
        <Caption>Совет ИИ становится «рекомендованным» только после подтверждения человеком: ментором, peer review или бизнес-ангелицей.</Caption>
        {q.feedback.length === 0 ? <Small>Пока нет обратной связи. Пройди peer review или запиши офис-часы с бизнес-ангелицей.</Small> : null}
        {q.feedback.map((f) => {
          const S = SRC[f.source];
          return (
            <Row key={f.id} align="flex-start" gap={12} style={{ paddingVertical: 6 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: srcColor[f.source], alignItems: 'center', justifyContent: 'center' }}><S.icon size={18} color="#fff" /></View>
              <View style={{ flex: 1, gap: 4 }}>
                <Row wrap gap={6}>
                  <Badge label={S.label} bg={c.surfaceAlt} color={srcColor[f.source]} />
                  {f.source === 'ai' && (f.status === 'recommended' ? <Badge label={`✓ рекомендовано · ${f.confirmedBy}`} bg="rgba(31,138,91,0.12)" color={c.success} /> : <Badge label="ждёт подтверждения человеком" bg="rgba(184,110,11,0.12)" color={c.warning} />)}
                  <Caption>{f.author}</Caption>
                </Row>
                <Small>{f.text}</Small>
              </View>
              {f.source === 'ai' && f.status === 'pending' && (role === 'angel' || role === 'admin') ? (
                <Button small icon={CheckCircle2} label="Подтвердить" onPress={() => confirm(f.id, role === 'angel' ? 'Жулдыз К., бизнес-ангелица' : 'Ментор AI Startify')} />
              ) : null}
            </Row>
          );
        })}
        {role === 'participant' && q.feedback.some((f) => f.status === 'pending') ? <Button small variant="ghost" label="Попросить бизнес-ангелицу подтвердить" onPress={() => router.push('/angels')} /> : null}
      </Card>
      <SourceNote label="Принцип" text="Критерии оценки не меняются и едины для всех: Quality Coach лишь показывает, как проект выглядит по рубрике экспертов, и помогает дорасти до неё." />
    </Screen>
  );
}
