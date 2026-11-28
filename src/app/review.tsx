import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { EyeOff, Send } from 'lucide-react-native';
import { Field } from '@/components/form';
import { Badge, Body, BodyStrong, Button, Caption, Card, DemoBadge, ErrorState, H3, Loading, PageHeader, Row, Screen, Small, useQuery } from '@/components/ui';
import { SECTION_LABELS } from '@/components/passport-shared';
import { fonts, radius, space, useLayout, useTheme } from '@/theme';
import { PASSPORT_KEYS, useApp } from '@/store/app';
import { api } from '@/services';

export default function Review() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const given = useApp((s) => s.peerReviewGiven);
  const received = useApp((s) => s.peerReviewReceived);
  const give = useApp((s) => s.givePeerReview);
  const addFeedback = useApp((s) => s.addFeedback);
  const rubric = useQuery(() => api.cup.rubric());
  const other = useQuery(() => api.projects.get('p2'));
  const [scores, setScores] = useState<Record<string, number>>({});
  const [comment, setComment] = useState('');
  const [waiting, setWaiting] = useState(false);

  const submit = () => {
    setWaiting(true);
    setTimeout(() => {
      give();
      addFeedback({ id: 'peer-1', source: 'peer', author: 'Сквад «Ұшқын»', text: 'Сильная проблема и понятная аудитория. Добавьте цифры по экономии времени из интервью.', status: 'human' });
      setWaiting(false);
    }, 1200);
  };

  const all = rubric.data && rubric.data.every((r) => scores[r.key]);

  return (
    <Screen>
      <PageHeader overline="Startup Passport · Peer review" title="Обмен паспортами между сквадами" subtitle="Ты оцениваешь чужой проект по той же рубрике, что эксперты Cup, — и учишься смотреть на свой глазами жюри." right={<DemoBadge />} />
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.lg, alignItems: 'flex-start' }}>
        <Card style={{ flex: 1, alignSelf: 'stretch', gap: space.md }}>
          <Row gap={8}><EyeOff size={18} color={c.textMuted} /><Caption>Анонимно: имена, пол и состав команды скрыты — как на региональном отборе</Caption></Row>
          {other.loading ? <Loading /> : other.error || !other.data ? <ErrorState message={other.error ?? 'Проект не найден'} onRetry={other.retry} /> : (
            <>
              <H3>Проект № 2 · Медицина · Астана</H3>
              {PASSPORT_KEYS.map((k) => (
                <View key={k} style={{ gap: 2 }}>
                  <Caption>{SECTION_LABELS[k].label}</Caption>
                  <Body style={{ fontSize: 15 }}>{k === 'team' ? 'Медсестра (идея, продажи) и разработчик.' : other.data!.passport[k]}</Body>
                </View>
              ))}
            </>
          )}
        </Card>
        <Card style={{ width: isWide ? 440 : undefined, alignSelf: 'stretch', gap: space.md }}>
          <BodyStrong>Рубрика оценки</BodyStrong>
          <Caption>Демо-рубрика; в проде загружается из CupAPI.rubric() — единая для экспертов и peer review.</Caption>
          {rubric.loading ? <Loading /> : rubric.data?.map((r) => (
            <View key={r.key} style={{ gap: 6 }}>
              <Row style={{ justifyContent: 'space-between' }}><Small>{r.label}</Small><Caption>{r.hint}</Caption></Row>
              <Row gap={6}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${r.label}: ${n}`} onPress={() => setScores((s) => ({ ...s, [r.key]: n }))} style={{ flex: 1, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: scores[r.key] === n ? c.primary : c.surfaceAlt }}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: scores[r.key] === n ? '#fff' : c.text }}>{n}</Text>
                  </Pressable>
                ))}
              </Row>
            </View>
          ))}
          <Field label="Один главный совет" value={comment} onChangeText={setComment} multiline placeholder="Что сделать, чтобы проект стал сильнее?" />
          <Row gap={8} wrap>
            <Button small variant="soft" label="Демо: заполнить" onPress={() => { setScores({ problem: 5, solution: 4, market: 4, model: 4, team: 4 }); setComment('Покажите, сколько клиник уже согласились на пилот.'); }} />
          </Row>
          {given ? (
            <Card tone="soft" style={{ gap: 4 }}>
              <Badge label="peer review" />
              <BodyStrong>Твой паспорт оценил сквад «Ұшқын»: {String(received?.score ?? 0).replace('.', ',')} / 5 = {String(Math.round((received?.score ?? 0) * 40) / 10).replace('.', ',')} / 20 в шкале Quality Coach</BodyStrong>
              <Small>«{received?.comment}»</Small>
              <Button small label="Вернуться в паспорт" onPress={() => router.push('/passport')} />
            </Card>
          ) : (
            <Button label={waiting ? 'Отправляем и ждём встречную оценку…' : 'Отправить оценку'} icon={Send} loading={waiting} disabled={!all} onPress={submit} />
          )}
        </Card>
      </View>
    </Screen>
  );
}
