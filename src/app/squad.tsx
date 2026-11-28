import { useState } from 'react';
import { Platform, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { Bot, CheckCheck, Copy, UserPlus } from 'lucide-react-native';
import { Avatar, Badge, Body, BodyStrong, Button, Caption, Card, DemoBadge, Grid, H3, PageHeader, ProgressBar, Row, Screen, Small, SourceNote } from '@/components/ui';
import { palette, space, useTheme } from '@/theme';
import { useApp, useMySquad } from '@/store/app';
import { SOURCES } from '@/data/demo';

export default function Squad() {
  const { welcome } = useLocalSearchParams<{ welcome?: string }>();
  const { c } = useTheme();
  const squad = useMySquad();
  const me = useApp((s) => s.me);
  const checkIn = useApp((s) => s.checkIn);
  const invite = useApp((s) => s.inviteFriend);
  const [copied, setCopied] = useState(false);
  const link = `${Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : 'https://birge-aistartify.vercel.app'}/onboarding?invite=${me.name.toUpperCase()}-QDM`;
  const full = squad.members.length >= 3;

  return (
    <Screen>
      <PageHeader overline="Сквад · приходи с подругой" title={`Сквад «${squad.name}»`} subtitle="2–3 человека, общий прогресс недели и чек-ины. Сквад видит шаги друг друга, а не оценки." right={<DemoBadge />} />
      {welcome ? (
        <Card tone="soft">
          <BodyStrong>Готово, {me.name}! Ты в скваде «{squad.name}». Следующий шаг — 15 минут с ИИ-ментором.</BodyStrong>
          <Row wrap gap={8}><Button label="Начать с ментором" icon={Bot} onPress={() => router.push('/mentor')} /></Row>
        </Card>
      ) : null}
      <Grid cols={2}>
        <Card style={{ gap: space.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H3>Участницы и участники</H3>
            <Badge label={`${squad.members.length} / 3`} />
          </Row>
          {squad.members.map((m) => (
            <Row key={m.name} gap={12}>
              <Avatar initials={m.initials} color={m.color} size={40} />
              <View style={{ flex: 1 }}>
                <BodyStrong>{m.name}{m.isMe ? ' (ты)' : ''}</BodyStrong>
                <Small>{m.checkins} чек-инов на этой неделе</Small>
              </View>
              {m.checkins > 0 ? <CheckCheck size={20} color={c.success} /> : null}
            </Row>
          ))}
          <View style={{ gap: 6 }}>
            <Row style={{ justifyContent: 'space-between' }}><Small>Общий прогресс недели</Small><BodyStrong>{squad.weekDone} / {squad.weekTotal}</BodyStrong></Row>
            <ProgressBar value={(squad.weekDone / squad.weekTotal) * 100} />
          </View>
          <Button label="Чек-ин: я сделала шаг сегодня" icon={CheckCheck} onPress={checkIn} />
          <Caption>Шаги недели: 1 интервью · раздел паспорта · чек-ин сквада · 1 раунд Pitch Shield</Caption>
        </Card>
        <Card style={{ gap: space.md, alignItems: 'flex-start' }}>
          <H3>Позвать подругу</H3>
          <Small>Отправь ссылку или покажи QR. Подруга попадёт сразу в твой сквад.</Small>
          <View style={{ padding: 12, backgroundColor: '#fff', borderRadius: 16, alignSelf: 'center' }} accessibilityLabel="QR-код приглашения">
            <QRCode value={link} size={168} color={palette.ink900} backgroundColor="#fff" />
          </View>
          <Body numberOfLines={1} style={{ fontSize: 13 }}>{link}</Body>
          <Row wrap gap={8}>
            <Button small variant="ghost" icon={Copy} label={copied ? 'Скопировано ✓' : 'Скопировать ссылку'} onPress={async () => { await Clipboard.setStringAsync(link); setCopied(true); }} />
            <Button small icon={UserPlus} disabled={full} label={full ? 'Сквад собран' : 'Демо: подруга приняла'} onPress={() => invite('Жанель')} />
          </Row>
        </Card>
      </Grid>
      <SourceNote text={SOURCES.healy} />
    </Screen>
  );
}
