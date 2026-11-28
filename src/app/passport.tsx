import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowRight, CheckCircle2, Gauge, Trophy, Users, Wand2 } from 'lucide-react-native';
import { Field } from '@/components/form';
import { AutoApplication, SECTION_LABELS, useEvidence } from '@/components/passport-shared';
import { Badge, BodyStrong, Button, Caption, Card, Chip, Countdown, DemoBadge, H3, Hero, Overline, PageHeader, ProgressBar, Ring, Row, Screen, Small, SourceNote } from '@/components/ui';
import { fonts, palette, space, type as T, useLayout, useTheme } from '@/theme';
import { CUP, SOURCES } from '@/data/demo';
import { PASSPORT_KEYS, readinessOf, useApp, useMyProject } from '@/store/app';
import { nextAction, scorePassport, total } from '@/store/quality';
import { api } from '@/services';
import type { PassportKey, SkillRole } from '@/data/types';

const ROLES: { key: SkillRole; label: string }[] = [
  { key: 'idea', label: 'Есть идея' },
  { key: 'dev', label: 'Разработка' },
  { key: 'design', label: 'Дизайн' },
  { key: 'sales', label: 'Продажи' },
];

export default function PassportScreen() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const project = useMyProject();
  const me = useApp((s) => s.me);
  const setMe = useApp((s) => s.setMe);
  const setField = useApp((s) => s.setPassportField);
  const fill = useApp((s) => s.fillPassportDemo);
  const peerGiven = useApp((s) => s.peerReviewGiven);
  const peer = useApp((s) => s.peerReviewReceived);
  const cupStatus = useApp((s) => s.cupStatus);
  const setCupStatus = useApp((s) => s.setCupStatus);
  const ev = useEvidence();
  const r = readinessOf(project, !!peer);
  const cs = scorePassport(project.passport, ev);
  const score = total(cs);
  const na = nextAction(cs, ev);

  useEffect(() => {
    if (r.ready && cupStatus === 'none') setCupStatus('auto');
  }, [r.ready, cupStatus, setCupStatus]);

  return (
    <Screen>
      <PageHeader overline="Incubator · Startup Passport" title={project.title} subtitle={project.tagline} right={<Row gap={8}><DemoBadge /><Button small variant="soft" icon={Wand2} label="Демо: заполнить разделы" onPress={fill} /></Row>} />
      <AutoApplication />
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.lg, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: space.lg, alignSelf: 'stretch' }}>
          <Card style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center', flexWrap: 'wrap' }}>
            <Ring value={r.value} size={116}>
              <Text style={{ fontFamily: fonts.display, fontSize: 34, color: c.text }}>{r.value}%</Text>
              <Caption>готовность</Caption>
            </Ring>
            <View style={{ flex: 1, minWidth: 220, gap: 6 }}>
              <Row gap={8} wrap>
                <BodyStrong>Шкала готовности 0–100%</BodyStrong>
                <Badge label={r.source === 'ai' ? 'балл AI-анализа' : 'правило'} bg={c.primarySoft} color={c.primary} />
              </Row>
              <Small>Если AI-анализ выдаёт балл — используем его, иначе правило: заполнены все разделы (6 × 12,5%) + пройден peer review (25%).</Small>
              <Row gap={12} wrap>
                <Caption>Разделы: {r.filled}/6</Caption>
                <Caption>Peer review: {peer ? 'пройден ✓' : peerGiven ? 'ждём ответ' : 'не начат'}</Caption>
              </Row>
            </View>
          </Card>
          {PASSPORT_KEYS.map((k) => (
            <Card key={k} style={{ gap: 6 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <H3>{SECTION_LABELS[k].label}</H3>
                {project.passport[k].trim().length >= 12 ? <CheckCircle2 size={18} color={c.success} /> : <Caption>{SECTION_LABELS[k].hint}</Caption>}
              </Row>
              <Field label={SECTION_LABELS[k].hint} value={project.passport[k]} onChangeText={(v) => setField(k, v)} multiline placeholder={k === 'problem' ? 'Начни с AI-ментора — он соберёт черновик за 15 минут' : 'Пиши коротко и с цифрами'} />
              {k === 'problem' && !project.passport.problem && <Button small variant="ghost" label="Собрать с AI-ментором" onPress={() => router.push('/mentor')} />}
            </Card>
          ))}
        </View>

        <View style={{ width: isWide ? 380 : undefined, alignSelf: 'stretch', gap: space.lg }}>
          <Card style={{ gap: space.md }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Row gap={8}><Gauge size={20} color={c.primary} /><BodyStrong>Quality Coach</BodyStrong></Row>
              <Text style={{ fontFamily: fonts.display, fontSize: 30, color: c.primary }}>{score}<Text style={[T.small, { color: c.textMuted }]}>/100</Text></Text>
            </Row>
            <Caption>Оценка в формате рубрики Cup (демо). В проде — официальная рубрика через CupAPI.rubric(), единая для экспертов и peer review</Caption>
            {cs.map((x) => (
              <View key={x.key} style={{ gap: 3 }}>
                <Row style={{ justifyContent: 'space-between' }}><Small>{x.label}</Small><Caption>{x.score}/20</Caption></Row>
                <ProgressBar value={(x.score / 20) * 100} height={6} color={x.score < 10 ? c.warning : c.primary} />
              </View>
            ))}
            <Card tone="soft" style={{ gap: 4 }}>
              <Overline>Следующее действие</Overline>
              <BodyStrong>{na.action}</BodyStrong>
            </Card>
            <Button label="Открыть Quality Coach" icon={ArrowRight} onPress={() => router.push('/quality')} />
          </Card>

          <Card style={{ gap: space.md }}>
            <Row gap={8}><Users size={20} color={c.primary} /><BodyStrong>Peer review между сквадами</BodyStrong></Row>
            <Small>Обмен паспортами со сквадом «Ұшқын». Оценка по той же рубрике, что у Cup.</Small>
            {peer ? (
              <Card tone="grey" style={{ gap: 4 }}>
                <Badge label="peer review" />
                <BodyStrong>Средний балл {String(peer.score).replace('.', ',')} / 5 = {String(Math.round(peer.score * 4 * 10) / 10).replace('.', ',')} / 20</BodyStrong>
                <Caption>Peer review ставит 1–5 по критерию, Quality Coach — /20: ×4 для одной шкалы</Caption>
                <Small>«{peer.comment}»</Small>
              </Card>
            ) : null}
            <Button variant={peer ? 'soft' : 'primary'} label={peer ? 'Открыть peer review' : 'Оценить паспорт сквада «Ұшқын»'} onPress={() => router.push('/review')} />
          </Card>

          <Card style={{ gap: space.md }}>
            <BodyStrong>Моя роль в команде</BodyStrong>
            <Row wrap gap={8}>{ROLES.map((x) => <Chip key={x.key} label={x.label} active={me.skillRole === x.key} onPress={() => setMe({ skillRole: x.key })} />)}</Row>
            <Row wrap gap={8}>{[3, 6, 10].map((h) => <Chip key={h} label={`${h} ч/нед`} active={me.hoursPerWeek === h} onPress={() => setMe({ hoursPerWeek: h })} />)}</Row>
            <Small>Сфера: образование · город: {me.city}. По этим данным Co-founder Match подбирает партнёров с дополняющими навыками.</Small>
            <Button variant="ghost" label="Найти со-основателя" onPress={() => router.push('/match')} />
          </Card>
        </View>
      </View>
      <SourceNote text={SOURCES.pnas} />
    </Screen>
  );
}
