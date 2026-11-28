import type React from 'react';
import { useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, View } from 'react-native';
import { ArrowUpRight, Bot, RotateCcw, Send, ShieldAlert, TrendingUp, Wand2 } from 'lucide-react-native';
import { Badge, BodyStrong, Button, Caption, Card, DemoBadge, Overline, PageHeader, ProgressBar, Ring, Row, Screen, Small, SourceNote } from '@/components/ui';
import { BIRGE } from '@/constants/birge';
import { fonts, palette, radius, space, type as T, useLayout, useTheme } from '@/theme';
import { PITCH_QUESTIONS, SOURCES } from '@/data/demo';
import { useApp, useMyProject } from '@/store/app';
import { api } from '@/services';
import type { PitchTurn } from '@/data/types';

const TG = { header: '#229ED9', bgLight: '#DCE6EE', bgDark: '#0E1621', inLight: '#FFFFFF', inDark: '#182533', outLight: '#EFFDDE', outDark: '#2B5278' };

export function promotionRatio(turns: PitchTurn[]) {
  const done = turns.filter((t) => t.result);
  if (!done.length) return 0;
  return Math.round((done.filter((t) => t.usedRewrite || t.result?.answer_type === 'promotion').length / done.length) * 100);
}

export function committee(turns: PitchTurn[]) {
  const done = turns.filter((t) => t.result);
  const avg = done.length ? done.reduce((n, t) => n + (t.usedRewrite ? Math.max(8, t.result!.score) : t.result!.score), 0) / done.length : 0;
  const ratio = promotionRatio(turns);
  const decision = ratio >= BIRGE.promotionRatioTarget && avg >= 7 ? 'Инвестировать' : ratio >= 50 && avg >= 6 ? 'Следующий раунд' : 'Доработать';
  return { avg: Math.round(avg * 10) / 10, ratio, decision };
}

const typeLabel = (t: 'promotion' | 'prevention') => (t === 'promotion' ? 'рост · promotion' : 'риски · prevention');

export default function Pitch() {
  const { c, isDark } = useTheme();
  const { isWide } = useLayout();
  const project = useMyProject();
  const pitch = useApp((s) => s.pitch);
  const add = useApp((s) => s.addPitchTurn);
  const update = useApp((s) => s.updatePitchTurn);
  const nextRound = useApp((s) => s.nextPitchRound);
  const reset = useApp((s) => s.resetPitch);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const q = PITCH_QUESTIONS[pitch.round];
  const currentTurn = pitch.turns[pitch.round];
  const ratio = promotionRatio(pitch.turns);
  const com = committee(pitch.turns);
  const projectText = `${project.title}: ${project.tagline}. Проблема: ${project.passport.problem} Аудитория: ${project.passport.audience} Модель: ${project.passport.model}`;

  const send = async (text: string) => {
    if (!text.trim() || !q || currentTurn) return;
    setInput('');
    add({ questionId: q.id, answer: text.trim(), result: null });
    setBusy(true);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
    const result = await api.llm.analyzePitch({ questionId: q.id, question: q.text, questionType: q.type, answer: text.trim(), project: projectText });
    update(pitch.round, { result });
    setBusy(false);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80);
  };

  const bubble = (side: 'in' | 'out', children: React.ReactNode, key: string) => (
    <View key={key} style={{ alignSelf: side === 'out' ? 'flex-end' : 'flex-start', maxWidth: '88%', backgroundColor: side === 'out' ? (isDark ? TG.outDark : TG.outLight) : isDark ? TG.inDark : TG.inLight, borderRadius: 14, borderBottomLeftRadius: side === 'in' ? 4 : 14, borderBottomRightRadius: side === 'out' ? 4 : 14, paddingHorizontal: 12, paddingVertical: 8, gap: 6 }}>
      {children}
    </View>
  );
  const msg = (t: string) => <Text style={[T.body, { fontSize: 15, lineHeight: 21, color: c.text }]}>{t}</Text>;

  return (
    <Screen>
      <PageHeader overline="xVenture · питч-симулятор в Telegram" title="Pitch Shield" subtitle="4 раунда вопросов ИИ-инвестора. После каждого ответа — разбор и переписанный вариант: «коротко закрой риск → переведи разговор на рост»." right={<Row gap={8}><DemoBadge /><Button small variant="soft" icon={RotateCcw} label="Заново" onPress={reset} /></Row>} />
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.lg, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, alignSelf: 'stretch', borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: c.border }}>
          <View style={{ backgroundColor: TG.header, paddingHorizontal: space.lg, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: palette.ink900, alignItems: 'center', justifyContent: 'center' }}><Bot size={20} color={palette.gold500} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontFamily: fonts.bodyBold, fontSize: 15 }}>xVenture · ИИ-инвестор</Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, fontFamily: fonts.body }}>{busy ? 'анализирует ответ…' : `раунд ${Math.min(pitch.round + 1, 4)} из 4`}</Text>
            </View>
            <Badge label={`Promotion ${ratio}%`} bg="rgba(255,255,255,0.2)" color="#fff" />
          </View>
          <ScrollView ref={scroll} style={{ height: isWide ? 520 : 480, backgroundColor: isDark ? TG.bgDark : TG.bgLight }} contentContainerStyle={{ padding: space.md, gap: 8 }}>
            {bubble('in', msg(`Добрый день! Я ИИ-инвестор xVenture. Посмотрел ${project.title}. Задам 4 вопроса — отвечайте так, как ответили бы на Demo Day.`), 'intro')}
            {PITCH_QUESTIONS.slice(0, pitch.round + 1).map((qq, i) => {
              const turn = pitch.turns[i];
              return (
                <View key={qq.id} style={{ gap: 8 }}>
                  {bubble('in', <>
                    <Text style={[T.caption, { color: qq.type === 'prevention' ? c.warning : c.success, fontFamily: fonts.bodyBold }]}>Раунд {i + 1} · вопрос про {typeLabel(qq.type)}</Text>
                    {msg(qq.text)}
                  </>, `q${i}`)}
                  {turn ? bubble('out', msg(turn.answer), `a${i}`) : null}
                  {turn?.result ? bubble('in', <>
                    <Row wrap gap={6}>
                      <Badge label={`вопрос: ${typeLabel(turn.result.question_type)}`} bg={c.surfaceAlt} />
                      <Badge label={`ответ: ${typeLabel(turn.result.answer_type)}`} bg={turn.result.answer_type === 'prevention' ? 'rgba(184,110,11,0.15)' : 'rgba(31,138,91,0.15)'} color={turn.result.answer_type === 'prevention' ? c.warning : c.success} />
                      <Badge label={`${turn.result.score}/10`} bg={c.primarySoft} color={c.primary} />
                      <Caption>{turn.result.source === 'llm' ? 'Claude' : turn.result.source === 'cache' ? 'кэш (демо)' : 'правила (демо); в проде — LLM через xVenture API'}</Caption>
                    </Row>
                    <Text style={[T.small, { color: c.text }]}>{turn.result.feedback}</Text>
                    {turn.result.answer_type === 'prevention' || turn.result.rewritten_answer !== turn.answer ? (
                      <View style={{ borderLeftWidth: 3, borderLeftColor: c.success, paddingLeft: 10, gap: 4 }}>
                        <Text style={[T.caption, { color: c.success, fontFamily: fonts.bodyBold }]}>Переписанный ответ: закрой риск → переведи на рост</Text>
                        <Text style={[T.small, { color: c.text, fontFamily: fonts.bodyMedium }]}>{turn.result.rewritten_answer}</Text>
                      </View>
                    ) : null}
                  </>, `r${i}`) : null}
                  {turn?.usedRewrite ? bubble('out', <>
                    <Text style={[T.caption, { color: c.success, fontFamily: fonts.bodyBold }]}>Новый ответ ✓</Text>
                    {msg(turn.result!.rewritten_answer)}
                  </>, `rw${i}`) : null}
                </View>
              );
            })}
            {busy && bubble('in', <ActivityIndicator color={TG.header} />, 'busy')}
            {pitch.finished && bubble('in', <>
              <Text style={[T.caption, { color: c.primary, fontFamily: fonts.bodyBold }]}>Решение инвестиционного комитета</Text>
              <Text style={{ fontFamily: fonts.display, fontSize: 26, color: c.text }}>{com.decision}</Text>
              <Text style={[T.small, { color: c.textMuted }]}>Средний балл {com.avg}/10 · Promotion Ratio {com.ratio}%</Text>
            </>, 'final')}
          </ScrollView>
          {!pitch.finished && (
            <View style={{ padding: space.md, gap: 8, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.border }}>
              {currentTurn?.result ? (
                <Row gap={8} wrap>
                  {currentTurn.result.answer_type === 'prevention' && !currentTurn.usedRewrite && (
                    <Button icon={TrendingUp} label="Ответить переписанным вариантом" onPress={() => update(pitch.round, { usedRewrite: true })} />
                  )}
                  <Button variant={currentTurn.result.answer_type === 'prevention' && !currentTurn.usedRewrite ? 'ghost' : 'primary'} icon={ArrowUpRight} label={pitch.round < 3 ? 'Следующий раунд' : 'Решение комитета'} onPress={() => { nextRound(); setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80); }} />
                </Row>
              ) : (
                <>
                  <Row gap={8}>
                    <TextInput accessibilityLabel="Ваш ответ инвестору" value={input} onChangeText={setInput} onSubmitEditing={() => send(input)} editable={!busy && !currentTurn} placeholder="Ваш ответ инвестору…" placeholderTextColor={c.textMuted} style={{ flex: 1, minHeight: 48, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, paddingHorizontal: 16, fontFamily: fonts.body, fontSize: 15, color: c.text, backgroundColor: c.bg }} />
                    <Button label="" icon={Send} accessibilityLabel="Отправить" disabled={busy || !!currentTurn} onPress={() => send(input)} />
                  </Row>
                  {q && <Button small variant="soft" icon={Wand2} label="Демо: типичный ответ" disabled={busy || !!currentTurn} onPress={() => send(q.demoAnswer)} />}
                </>
              )}
            </View>
          )}
        </View>

        <View style={{ width: isWide ? 360 : undefined, alignSelf: 'stretch', gap: space.lg }}>
          <Card style={{ alignItems: 'center', gap: space.sm }}>
            <Overline>Promotion Ratio</Overline>
            <Ring value={ratio} size={140} color={c.success}>
              <Text style={{ fontFamily: fonts.display, fontSize: 40, color: c.text }}>{ratio}%</Text>
              <Caption>{`цель ${BIRGE.promotionRatioTarget}%`}</Caption>
            </Ring>
            <Small center>Доля ответов в рамке роста. Переписанный ответ засчитывается как promotion.</Small>
          </Card>
          <Card style={{ gap: 10 }}>
            <BodyStrong>Раунды</BodyStrong>
            {PITCH_QUESTIONS.map((qq, i) => {
              const t = pitch.turns[i];
              const good = t?.usedRewrite || t?.result?.answer_type === 'promotion';
              return (
                <Row key={qq.id} gap={10}>
                  {qq.type === 'prevention' ? <ShieldAlert size={18} color={c.warning} /> : <TrendingUp size={18} color={c.success} />}
                  <Small style={{ flex: 1 }}>Раунд {i + 1}: вопрос про {qq.type === 'prevention' ? 'риски' : 'рост'}</Small>
                  <Caption>{t?.result ? (good ? '✓ рост' : '⚠ риск') : '—'}</Caption>
                </Row>
              );
            })}
            <ProgressBar value={(pitch.turns.filter((t) => t.result).length / 4) * 100} color={TG.header} />
          </Card>
          {pitch.finished && (
            <Card tone="dark" style={{ gap: 6 }}>
              <Overline color={palette.gold500}>Решение комитета</Overline>
              <Text style={{ fontFamily: fonts.display, fontSize: 30, color: '#fff' }}>{com.decision}</Text>
              <Text style={[T.small, { color: '#CFD0D6' }]}>Средний балл {com.avg}/10 · Promotion Ratio {com.ratio}%</Text>
            </Card>
          )}
          <SourceNote text={SOURCES.kanze} />
        </View>
      </View>
    </Screen>
  );
}
