import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Bot, Check, IdCard, Send, Sparkles, Timer, Wand2 } from 'lucide-react-native';
import { Badge, BodyStrong, Button, Caption, Card, Chip, DemoBadge, PageHeader, ProgressBar, Row, Screen, Small } from '@/components/ui';
import { fonts, radius, space, type as T, useLayout, useTheme } from '@/theme';
import { SPHERES } from '@/data/demo';
import { useApp } from '@/store/app';
import { api } from '@/services';
import { SPHERE_ICONS } from '@/components/form';

type Step = { key: string; q: string; hint: string; demo: string };

const stepsFor = (sphereLabel: string, problems: string[]): Step[] => [
  { key: 'sphere', q: 'Начнём не с «идеи стартапа», а с твоей жизни. В какой сфере ты разбираешься изнутри?', hint: 'Выбери сферу', demo: sphereLabel },
  { key: 'role', q: 'Кем ты работаешь, учишься или проходишь практику в этой сфере?', hint: 'Например: учитель математики, студентка педфака', demo: 'Учитель математики в частной школе, 3 года стажа' },
  { key: 'pain', q: 'Что в этой работе отнимает больше всего сил или раздражает каждую неделю?', hint: problems.join(' · '), demo: problems[0] ?? 'Рутина отнимает время' },
  { key: 'who', q: 'У кого ещё такая же проблема? Опиши этих людей.', hint: 'Кто они, где работают, сколько их', demo: 'Учителя начальной и средней школы: у каждого 4–6 классов по 25 учеников' },
  { key: 'cost', q: 'Сколько это стоит: часов, денег, нервов? Хватит примерной цифры.', hint: 'Часы в неделю, потери в тенге', demo: '6–8 часов в неделю на проверку тетрадей; ученики получают обратную связь через неделю' },
  { key: 'now', q: 'Как это решают сейчас и почему это неудобно?', hint: 'Вручную, Excel, WhatsApp, никак', demo: 'Проверяют вручную вечером, иногда берут тетради домой; готовые онлайн-сервисы не понимают казахский и русский одновременно' },
  { key: 'draft', q: 'Отлично! Собираю черновик раздела «Проблема» для твоего Startup Passport…', hint: '', demo: '' },
];

export default function Mentor() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const me = useApp((s) => s.me);
  const mentor = useApp((s) => s.mentor);
  const setMentor = useApp((s) => s.setMentor);
  const setField = useApp((s) => s.setPassportField);
  const sphere = SPHERES.find((s) => s.key === (me.sphere ?? 'education'))!;
  const steps = stepsFor(sphere.label, sphere.problems);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [now, setNow] = useState(Date.now());
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);

  const elapsed = mentor.startedAt ? Math.max(0, Math.floor(((mentor.finishedAt ?? now) - mentor.startedAt) / 1000)) : 0;
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  const generate = async (answers: Record<string, string>) => {
    setBusy(true);
    const r = await api.llm.problemDraft({ sphere: answers.sphere ?? sphere.label, role: answers.role ?? '', pain: answers.pain ?? '', who: answers.who ?? '', cost: answers.cost ?? '', now: answers.now ?? '' });
    setMentor({ draft: r.text, draftSource: r.source, finishedAt: Date.now(), step: 7 });
    setBusy(false);
  };

  const answer = (text: string) => {
    const st = steps[mentor.step];
    if (!text.trim() || !st) return;
    const answers = { ...mentor.answers, [st.key]: text.trim() };
    const next = mentor.step + 1;
    setMentor({ answers, step: next, startedAt: mentor.startedAt ?? Date.now() });
    setInput('');
    if (next === 6) void generate(answers);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  };

  const save = () => {
    setField('problem', mentor.draft);
    if (mentor.answers.who) setField('audience', mentor.answers.who);
    setSaved(true);
  };

  const bubble = (who: 'bot' | 'me', text: string, key: string) => (
    <View key={key} style={{ alignSelf: who === 'me' ? 'flex-end' : 'flex-start', maxWidth: '86%', flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
      {who === 'bot' && <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}><Bot size={17} color="#fff" /></View>}
      <View style={{ backgroundColor: who === 'me' ? c.primary : c.surface, borderRadius: radius.lg, borderBottomLeftRadius: who === 'bot' ? 4 : radius.lg, borderBottomRightRadius: who === 'me' ? 4 : radius.lg, padding: space.md, borderWidth: who === 'bot' ? 1 : 0, borderColor: c.border, flexShrink: 1 }}>
        <Text style={[T.body, { color: who === 'me' ? '#fff' : c.text, fontSize: 15, lineHeight: 22 }]}>{text}</Text>
      </View>
    </View>
  );

  const current = steps[mentor.step];
  return (
    <Screen>
      <PageHeader
        overline="Incubator · AI-ментор"
        title="Первый результат за 15 минут"
        subtitle="7 шагов → черновик раздела «Проблема» в Startup Passport. Пользоваться ИИ здесь — нормально: это рабочий инструмент."
        right={
          <Row gap={8}>
            <DemoBadge />
            <Badge label={`⏱ ${mm}:${ss} / 15:00`} bg={c.primarySoft} color={c.primary} />
          </Row>
        }
      />
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.lg, alignItems: 'flex-start' }}>
        <Card style={{ flex: 1, alignSelf: 'stretch', gap: space.md, padding: 0, overflow: 'hidden' }}>
          <View style={{ padding: space.lg, paddingBottom: 0, gap: 6 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <BodyStrong>Шаг {Math.min(mentor.step + 1, 7)} из 7</BodyStrong>
              <Caption>{mentor.step >= 6 ? 'черновик готов' : `~${Math.max(1, 15 - Math.round(elapsed / 60))} мин осталось`}</Caption>
            </Row>
            <ProgressBar value={(Math.min(mentor.step, 7) / 7) * 100} />
          </View>
          <ScrollView ref={scroll} style={{ maxHeight: isWide ? 470 : undefined }} contentContainerStyle={{ padding: space.lg, gap: space.md, backgroundColor: c.bg }}>
            {steps.slice(0, Math.min(mentor.step + 1, 7)).map((s, i) => (
              <View key={s.key} style={{ gap: space.sm }}>
                {bubble('bot', s.q, `q${i}`)}
                {mentor.answers[s.key] ? bubble('me', mentor.answers[s.key], `a${i}`) : null}
              </View>
            ))}
            {busy && bubble('bot', 'Думаю над формулировкой… (если нет сети — соберу по шаблону)', 'busy')}
            {mentor.draft ? (
              <View style={{ gap: 8 }}>
                {bubble('bot', 'Вот черновик. Его можно отредактировать — это твой текст, а ИИ лишь помог собрать мысли.', 'done')}
              </View>
            ) : null}
          </ScrollView>
          {current && mentor.step < 6 ? (
            <View style={{ padding: space.lg, gap: space.sm, borderTopWidth: 1, borderTopColor: c.border }}>
              {current.key === 'sphere' ? (
                <Row wrap gap={8}>{SPHERES.map((s) => <Chip key={s.key} icon={SPHERE_ICONS[s.key]} label={s.label} active={s.key === sphere.key} onPress={() => { useApp.getState().setMe({ sphere: s.key }); answer(s.label); }} />)}</Row>
              ) : (
                <>
                  {current.key === 'pain' && <Row wrap gap={8}>{sphere.problems.map((p) => <Chip key={p} label={p} onPress={() => answer(p)} />)}</Row>}
                  <Row gap={8}>
                    <TextInput
                      accessibilityLabel="Ответ ментору"
                      value={input}
                      onChangeText={setInput}
                      onSubmitEditing={() => answer(input)}
                      placeholder={current.hint}
                      placeholderTextColor={c.textMuted}
                      style={{ flex: 1, minHeight: 48, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, paddingHorizontal: 16, fontFamily: fonts.body, fontSize: 15, color: c.text, backgroundColor: c.surface }}
                    />
                    <Button label="" icon={Send} accessibilityLabel="Отправить" onPress={() => answer(input)} />
                  </Row>
                  <Button small variant="soft" icon={Wand2} label="Демо: подставить ответ" onPress={() => answer(current.demo)} />
                </>
              )}
            </View>
          ) : null}
        </Card>

        <Card style={{ width: isWide ? 400 : undefined, alignSelf: 'stretch', gap: space.md }}>
          <Row gap={8}><IdCard size={20} color={c.primary} /><BodyStrong>Startup Passport · «Проблема»</BodyStrong></Row>
          {mentor.draft ? (
            <>
              <TextInput
                accessibilityLabel="Черновик раздела Проблема"
                multiline
                value={mentor.draft}
                onChangeText={(v) => setMentor({ draft: v })}
                style={{ minHeight: 190, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, padding: 14, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: c.text, textAlignVertical: 'top', backgroundColor: c.surface }}
              />
              <Row gap={6}><Sparkles size={14} color={c.accent} /><Caption>{mentor.draftSource === 'llm' ? 'Собрано ИИ-ментором (Claude через серверный прокси)' : 'Собрано по шаблону (офлайн-режим)'} · за {mm}:{ss}</Caption></Row>
              {saved ? (
                <Card tone="soft">
                  <Row gap={8}><Check size={18} color={c.success} /><BodyStrong>Сохранено в паспорт</BodyStrong></Row>
                  <Small>Первый результат готов. Следующий шаг — найти со-основателя и заполнить остальные разделы.</Small>
                  <Row wrap gap={8}>
                    <Button small label="Открыть паспорт" onPress={() => router.push('/passport')} />
                    <Button small variant="ghost" label="Co-founder Match" onPress={() => router.push('/match')} />
                  </Row>
                </Card>
              ) : (
                <Button label="Сохранить в Startup Passport" icon={IdCard} onPress={save} />
              )}
            </>
          ) : (
            <>
              <Small>Здесь появится черновик, как только ты ответишь на вопросы. Ментор использует только твои ответы — без выдуманных цифр.</Small>
              <View style={{ gap: 6 }}>
                {steps.slice(1, 6).map((s) => (
                  <Row key={s.key} gap={8}>
                    {mentor.answers[s.key] ? <Check size={16} color={c.success} /> : <Timer size={16} color={c.textMuted} />}
                    <Small>{{ role: 'Твоя роль', pain: 'Боль', who: 'У кого', cost: 'Цена проблемы', now: 'Как решают сейчас' }[s.key]}</Small>
                  </Row>
                ))}
              </View>
            </>
          )}
        </Card>
      </View>
    </Screen>
  );
}
