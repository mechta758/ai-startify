import { Text, View } from 'react-native';
import { CheckCircle2, Trophy } from 'lucide-react-native';
import { Badge, BodyStrong, Button, Card, Countdown, Hero, Overline, Row, Small } from './ui';
import { fonts, palette, type as T } from '@/theme';
import { CUP, SOURCES } from '@/data/demo';
import { useApp, useMyProject } from '@/store/app';
import { api } from '@/services';
import type { PassportKey } from '@/data/types';

export const SECTION_LABELS: Record<PassportKey, { label: string; hint: string }> = {
  problem: { label: 'Проблема', hint: 'У кого, как часто, сколько стоит' },
  audience: { label: 'Аудитория', hint: 'Кто пользуется и кто платит, сколько их' },
  solution: { label: 'Решение', hint: 'Что делает продукт' },
  value: { label: 'Ценность', hint: 'Измеримый результат для клиента' },
  model: { label: 'Бизнес-модель', hint: 'Кто платит, сколько и за что' },
  team: { label: 'Команда', hint: 'Кто что делает' },
};

export function useEvidence() {
  const match = useApp((s) => s.match);
  const peer = useApp((s) => s.peerReviewReceived);
  const prototype = useApp((s) => s.quality.prototype);
  return { interviews: match.sprintTasks.slice(0, 5).filter(Boolean).length, prototype, peerReview: !!peer, teamConfirmed: match.teamConfirmed };
}

export function AutoApplication() {
  const cupStatus = useApp((s) => s.cupStatus);
  const project = useMyProject();
  if (cupStatus === 'none') return null;
  if (cupStatus === 'optedOut')
    return (
      <Card tone="grey">
        <BodyStrong>Вы отказались от участия в National Founder Cup · Алматы</BodyStrong>
        <Small>Это нормально. Вернуться можно до дедлайна заявок — проект и паспорт сохранены.</Small>
        <Row gap={8}><Button small label="Вернуться в заявку" onPress={() => api.cup.setParticipation(project.id, true)} /></Row>
      </Card>
    );
  return (
    <Hero>
      <Row gap={10}><Trophy size={22} color={palette.gold500} /><Overline color={palette.gold500}>National Founder Cup · авто-заявка</Overline></Row>
      <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 32, color: '#fff' }}>
        {cupStatus === 'stayed' ? 'Вы участвуете в National Founder Cup · Алматы' : 'Ваш проект автоматически заявлен на National Founder Cup · Алматы'}
      </Text>
      <Text style={[T.small, { color: '#CFD0D6' }]}>
        Паспорт готов: все разделы заполнены и peer review пройден. Отбор анонимный — эксперты видят только проект, без имени, пола и состава команды. Критерии одинаковые для всех.
      </Text>
      <Row wrap gap={16} align="flex-end">
        <View><Text style={[T.caption, { color: '#CFD0D6' }]}>До дедлайна заявок</Text><Countdown to={CUP.deadline} color={palette.gold500} size={26} /></View>
        {cupStatus === 'auto' ? (
          <Row gap={8} wrap>
            <Button variant="gold" label="Остаюсь" icon={CheckCircle2} onPress={() => api.cup.setParticipation(project.id, true)} />
            <Button variant="light" label="Отказаться" onPress={() => api.cup.setParticipation(project.id, false)} />
          </Row>
        ) : (
          <Row gap={8} wrap>
            <Badge label="✓ Заявка подтверждена" bg="rgba(61,190,132,0.2)" color="#7BE0B0" />
            <Button small variant="light" label="Отказаться" onPress={() => api.cup.setParticipation(project.id, false)} />
          </Row>
        )}
      </Row>
      <Text style={[T.caption, { color: '#A3A5AE' }]}>Исследование: {SOURCES.pnas}</Text>
    </Hero>
  );
}

