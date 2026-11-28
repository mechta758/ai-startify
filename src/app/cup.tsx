import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { EyeOff, Presentation, Trophy, Users } from 'lucide-react-native';
import { AutoApplication, SECTION_LABELS } from '@/components/passport-shared';
import { BodyStrong, Button, Caption, Card, Countdown, DemoBadge, Grid, H3, Hero, IconCircle, Loading, Overline, PageHeader, Row, Screen, Small, SourceNote, useQuery } from '@/components/ui';
import { fonts, palette, space, type as T } from '@/theme';
import { SOURCES } from '@/data/demo';
import { PASSPORT_KEYS, readinessOf, useApp, useMyProject } from '@/store/app';
import { api } from '@/services';

export default function CupScreen() {
  const cup = useQuery(() => api.cup.current('Алматы'));
  const project = useMyProject();
  const peer = useApp((s) => s.peerReviewReceived);
  const role = useApp((s) => s.role);
  const r = readinessOf(project, !!peer);
  const cupStatus = useApp((s) => s.cupStatus);
  const setCupStatus = useApp((s) => s.setCupStatus);
  useEffect(() => {
    if (r.ready && cupStatus === 'none') setCupStatus('auto');
  }, [r.ready, cupStatus, setCupStatus]);
  const missing = [...PASSPORT_KEYS.filter((k) => project.passport[k].trim().length < 12).map((k) => `раздел «${SECTION_LABELS[k].label}»`), ...(peer ? [] : ['peer review'])];
  return (
    <Screen>
      <PageHeader overline="Founders League" title="National Founder Cup" subtitle="Онлайн-инкубация → региональный отбор (анонимный) → Demo Day. Критерии оценки едины для всех." right={<DemoBadge />} />
      {cup.loading || !cup.data ? <Loading /> : (
        <Hero>
          <Row gap={10}><Trophy size={22} color={palette.gold500} /><Overline color={palette.gold500}>{cup.data.title}</Overline></Row>
          <Text style={{ fontFamily: fonts.display, fontSize: 36, color: '#fff' }}>Демо-день {new Date(cup.data.demoDay).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}</Text>
          <Text style={[T.caption, { color: '#CFD0D6' }]}>До дедлайна заявок</Text>
          <Countdown to={cup.data.deadline} color={palette.gold500} size={28} />
        </Hero>
      )}
      {role === 'participant' && (
        cupStatus !== 'none' ? <AutoApplication /> : (
          <Card tone="soft">
            <Overline>Статус заявки</Overline>
            <BodyStrong>Ещё не готов: {r.value}% → не хватает: {missing.join(', ')}</BodyStrong>
            <Small>Когда паспорт дойдёт до 100%, проект будет заявлен автоматически. Отказаться можно в один клик.</Small>
            <Row gap={8}><Button small label="К паспорту" onPress={() => router.push('/passport')} /></Row>
          </Card>
        )
      )}
      <SourceNote label="Наши данные" text={SOURCES.survey} />
      <Grid cols={3}>
        <Card tone="grey"><IconCircle icon={Users} /><H3>01 · Онлайн-инкубация</H3><Small>Проект развивается на платформе AI Startify: ментор, паспорт, сквад.</Small></Card>
        <Card tone="grey"><IconCircle icon={EyeOff} /><H3>02 · Региональный отбор</H3><Small>Эксперты видят только проект. Имена, пол и состав команды скрыты.</Small></Card>
        <Card tone="grey"><IconCircle icon={Presentation} /><H3>03 · Demo Day</H3><Small>Финалисты выступают перед жюри. Отдельно — «Приз бизнес-ангелиц» (основная оценка жюри не меняется).</Small></Card>
      </Grid>
      <SourceNote text={SOURCES.pnas} />
      <Caption>Даты Cup — демо-данные.</Caption>
    </Screen>
  );
}
