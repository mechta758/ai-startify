import { Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Bot, CheckCheck, Gem, Handshake, ShieldCheck, Trophy, UserPlus, UsersRound } from 'lucide-react-native';
import { Avatar, Body, BodyStrong, Button, Caption, Card, Countdown, DemoBadge, Grid, H3, Hero, IconCircle, Overline, ProgressBar, Ring, Row, Screen, Small } from '@/components/ui';
import { ROLE_HOME } from '@/components/nav';
import { BIRGE } from '@/constants/birge';
import { fonts, palette, space, type as T, useLayout, useTheme } from '@/theme';
import { useT, type TKey } from '@/i18n';
import { readinessOf, useApp, useMyProject, useMySquad } from '@/store/app';
import { CUP } from '@/data/demo';
import { SURVEY } from '@/data/survey';

const JOURNEY: TKey[] = ['learn', 'create', 'train', 'perform', 'find', 'lead'];

export default function Home() {
  const role = useApp((s) => s.role);
  if (role !== 'participant') return <Redirect href={ROLE_HOME[role] as never} />;
  return <ParticipantHome />;
}

function Journey({ current }: { current: number }) {
  const t = useT();
  const { isPhone } = useLayout();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: space.sm }}>
      <View style={{ position: 'absolute', left: 16, right: 16, top: 15, height: 2, backgroundColor: 'rgba(215,154,49,0.45)' }} />
      {JOURNEY.map((k, i) => {
        const done = i < current;
        const now = i === current;
        return (
          <View key={k} style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: now ? '#fff' : palette.gold500, backgroundColor: done ? palette.gold500 : now ? palette.crimson500 : palette.ink900, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11, color: done ? palette.ink900 : now ? '#fff' : palette.gold500 }}>{`0${i + 1}`}</Text>
            </View>
            {(!isPhone || now) && <Text numberOfLines={1} style={[T.overline, { fontSize: 9, color: now ? '#fff' : '#CFD0D6', letterSpacing: 0.8 }]}>{t(k)}</Text>}
          </View>
        );
      })}
    </View>
  );
}

function ParticipantHome() {
  const t = useT();
  const { c } = useTheme();
  const { isPhone, isWide } = useLayout();
  const me = useApp((s) => s.me);
  const mentor = useApp((s) => s.mentor);
  const peer = useApp((s) => s.peerReviewReceived);
  const cupStatus = useApp((s) => s.cupStatus);
  const pitch = useApp((s) => s.pitch);
  const match = useApp((s) => s.match);
  const checkIn = useApp((s) => s.checkIn);
  const project = useMyProject();
  const squad = useMySquad();
  const r = readinessOf(project, !!peer);
  const promo = pitch.turns.filter((x) => x.result?.answer_type === 'promotion' || x.usedRewrite).length;
  const ratio = pitch.turns.length ? Math.round((promo / pitch.turns.length) * 100) : 0;
  const stage = cupStatus === 'stayed' ? 3 : r.filled > 0 ? 1 : 0;

  if (!me.registered) {
    return (
      <Screen>
        <Hero>
          <Row style={{ justifyContent: 'space-between' }}>
            <Overline color={palette.gold500}>BIRGE · вместе</Overline>
            <DemoBadge />
          </Row>
          <Text style={{ fontFamily: fonts.display, fontSize: isPhone ? 36 : 52, lineHeight: isPhone ? 38 : 54, color: '#fff' }}>{'Твой первый стартап\nначинается здесь'}</Text>
          <Text style={[T.body, { color: '#CFD0D6', maxWidth: 560 }]}>{t('skillNotGender')} Приходи с подругой — вдвоём проще не бросить.</Text>
          <Row wrap gap={10}>
            <Button variant="gold" label={t('register')} onPress={() => router.push('/onboarding')} />
            <Button variant="light" label="У меня приглашение подруги" icon={UserPlus} onPress={() => router.push('/onboarding?invite=DILNAZ-QDM')} />
          </Row>
          <Journey current={0} />
        </Hero>
        <Grid cols={3}>
          <Card tone="grey"><IconCircle icon={Bot} /><H3>Первый результат за 15 минут</H3><Small>ИИ-ментор начнёт с проблемы из твоей профессии, а не с «идеи стартапа».</Small></Card>
          <Card tone="grey"><IconCircle icon={UsersRound} /><H3>Сквад 2–3 человека</H3><Small>Общий прогресс и еженедельные чек-ины. Вместе проще не бросить.</Small></Card>
          <Card tone="grey"><IconCircle icon={Trophy} /><H3>Авто-заявка на Cup</H3><Small>Готовый проект заявляется на National Founder Cup автоматически — отказаться можно в 1 клик.</Small></Card>
        </Grid>
        <Card onPress={() => router.push('/research')} accessibilityLabel="Открыть исследование" style={{ flexDirection: isPhone ? 'column' : 'row', gap: space.lg, alignItems: isPhone ? 'flex-start' : 'center' }}>
          <View style={{ gap: 2, minWidth: 180 }}><Overline>Мы проверили гипотезы</Overline><BodyStrong>{`Опрос n = ${SURVEY.n} →`}</BodyStrong></View>
          {[[`${SURVEY.optIn.pct}% → ${SURVEY.optOut.pct}%`, 'подали бы сами / остались бы при авто-заявке'], [`${SURVEY.barriers[0].pct}%`, 'боятся выступать перед жюри'], [`${SURVEY.knowFounder.pct}%`, 'лично знают женщину-основательницу']].map(([v, l]) => (
            <View key={l} style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 30, color: c.primary }}>{v}</Text>
              <Small>{l}</Small>
            </View>
          ))}
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Hero>
        <Row style={{ justifyContent: 'space-between' }}>
          <Overline color={palette.gold500}>BIRGE · вместе</Overline>
          <DemoBadge />
        </Row>
        <View style={{ flexDirection: isWide ? 'row' : 'column', gap: space.xl, alignItems: isWide ? 'center' : 'stretch' }}>
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: isPhone ? 34 : 46, lineHeight: isPhone ? 36 : 48, color: '#fff' }}>{`${t('hello')}, ${me.name}!\n${t('slogan')}`}</Text>
            <Text style={[T.small, { color: '#CFD0D6' }]}>{t('skillNotGender')}</Text>
            <Journey current={stage} />
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderRadius: 20, padding: space.lg, flexDirection: 'row', gap: space.lg, alignItems: 'center', width: isWide ? 430 : undefined }}>
            <Ring value={r.value} size={isPhone ? 112 : 136} color={palette.gold500} track="rgba(255,255,255,0.14)">
              <Text style={{ fontFamily: fonts.display, fontSize: isPhone ? 32 : 40, color: palette.gold500 }}>{r.value}%</Text>
              <Text style={[T.caption, { color: '#CFD0D6', fontSize: 10.5 }]}>{t('passportShort')}</Text>
            </Ring>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[T.bodyStrong, { color: '#fff', lineHeight: 21 }]}>
                {cupStatus === 'stayed' ? 'Проект заявлен на Cup · Алматы' : cupStatus === 'optedOut' ? 'Вы отказались от заявки — можно вернуться' : r.ready ? 'Проект автоматически заявлен на Cup · Алматы' : `Ещё ${100 - (r.source === 'rule' ? r.value : Math.min(r.value, 99))}% — и проект автоматически заявлен на Cup · Алматы`}
              </Text>
              <Text style={[T.caption, { color: '#CFD0D6' }]}>Дедлайн заявок</Text>
              <Countdown to={CUP.deadline} color={palette.gold500} />
            </View>
          </View>
        </View>
      </Hero>

      <Grid cols={3}>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ gap: 2 }}>
              <Overline>Мой сквад</Overline>
              <H3>«{squad.name}» · {squad.weekDone}/{squad.weekTotal} шагов</H3>
            </View>
            <Row gap={-8}>{squad.members.map((m) => <Avatar key={m.name} initials={m.initials} color={m.color} size={34} />)}</Row>
          </Row>
          <ProgressBar value={(squad.weekDone / squad.weekTotal) * 100} />
          <Row gap={8} wrap>
            <Button small label={t('checkin')} icon={CheckCheck} onPress={checkIn} />
            <Button small variant="ghost" label={t('inviteFriend')} icon={UserPlus} onPress={() => router.push('/squad')} />
          </Row>
        </Card>
        <Card tone="grey" onPress={() => router.push('/mentor')} accessibilityLabel="Открыть AI-ментора">
          <Row align="flex-start" gap={12}>
            <IconCircle icon={Bot} />
            <View style={{ flex: 1, gap: 2 }}>
              <BodyStrong>AI-ментор · первый результат за 15 минут</BodyStrong>
              <Small>{mentor.draft ? 'Раздел «Проблема» собран ✓' : `Шаг ${Math.min(mentor.step + 1, 7)} из 7 — раздел «Проблема»`}</Small>
            </View>
          </Row>
          <ProgressBar value={(Math.min(mentor.step, 7) / 7) * 100} />
        </Card>
        <Card tone="grey" onPress={() => router.push('/pitch')} accessibilityLabel="Открыть Pitch Shield">
          <Row align="flex-start" gap={12}>
            <IconCircle icon={ShieldCheck} color={c.telegram} />
            <View style={{ flex: 1, gap: 2 }}>
              <BodyStrong>Pitch Shield · xVenture</BodyStrong>
              <Small>{pitch.turns.length ? `Promotion Ratio ${ratio}% → цель ${BIRGE.promotionRatioTarget}%` : '4 раунда вопросов ИИ-инвестора'}</Small>
            </View>
          </Row>
          <ProgressBar value={ratio} color={c.telegram} />
        </Card>
        <Card tone="grey" onPress={() => router.push('/match')} accessibilityLabel="Открыть Co-founder Match">
          <Row align="flex-start" gap={12}>
            <IconCircle icon={Handshake} color={palette.navy500} />
            <View style={{ flex: 1, gap: 2 }}>
              <BodyStrong>Co-founder Match</BodyStrong>
              <Small>{match.teamConfirmed ? 'Команда подтверждена ✓' : match.sprintWith ? 'Идёт пробный спринт 7 дней' : 'Найди разработчика с дополняющими навыками'}</Small>
            </View>
          </Row>
        </Card>
        <Card tone="grey" onPress={() => router.push('/cup')} accessibilityLabel="Открыть National Founder Cup">
          <Row align="flex-start" gap={12}>
            <IconCircle icon={Trophy} color={palette.gold700} />
            <View style={{ flex: 1, gap: 2 }}>
              <BodyStrong>National Founder Cup · Алматы</BodyStrong>
              <Small>Анонимный отбор: эксперты видят только проект.</Small>
            </View>
          </Row>
        </Card>
        <Card tone="grey" onPress={() => router.push('/angels')} accessibilityLabel="Открыть круг бизнес-ангелиц">
          <Row align="flex-start" gap={12}>
            <IconCircle icon={Gem} color={c.hubble} />
            <View style={{ flex: 1, gap: 2 }}>
              <BodyStrong>Круг бизнес-ангелиц</BodyStrong>
              <Small>30-минутные офис-часы с предпринимательницами.</Small>
            </View>
          </Row>
        </Card>
      </Grid>
      <Card onPress={() => router.push('/research')} accessibilityLabel="Открыть исследование" style={{ flexDirection: isPhone ? 'column' : 'row', gap: space.lg, alignItems: isPhone ? 'flex-start' : 'center' }}>
        <View style={{ gap: 2, minWidth: 180 }}><Overline>Мы проверили гипотезы</Overline><BodyStrong>{`Опрос n = ${SURVEY.n} →`}</BodyStrong></View>
        {[[`${SURVEY.optIn.pct}% → ${SURVEY.optOut.pct}%`, 'подали бы сами / остались бы при авто-заявке'], [`${SURVEY.barriers[0].pct}%`, 'боятся выступать перед жюри'], [`${SURVEY.knowFounder.pct}%`, 'лично знают женщину-основательницу']].map(([v, l]) => (
          <View key={l} style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 30, color: c.primary }}>{v}</Text>
            <Small>{l}</Small>
          </View>
        ))}
      </Card>
      <Caption>Все имена и проекты на этом экране — демо-данные.</Caption>
    </Screen>
  );
}
