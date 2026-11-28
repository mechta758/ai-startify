import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CalendarCheck, CheckCircle2, Gem, Heart, Rocket } from 'lucide-react-native';
import { Avatar, Badge, BodyStrong, Button, Caption, Card, Chip, DemoBadge, ErrorState, Grid, H3, Loading, Overline, PageHeader, Row, Screen, Small, useQuery } from '@/components/ui';
import { fonts, palette, radius, space, type as T, useTheme } from '@/theme';
import { useApp } from '@/store/app';
import { api } from '@/services';

export default function Angels() {
  const { c } = useTheme();
  const role = useApp((s) => s.role);
  const bookings = useApp((s) => s.bookings);
  const book = useApp((s) => s.book);
  const vote = useApp((s) => s.angelVote);
  const setVote = useApp((s) => s.vote);
  const tracker = useApp((s) => s.tracker);
  const setTracker = useApp((s) => s.setTracker);
  const feedback = useApp((s) => s.quality.feedback);
  const confirm = useApp((s) => s.confirmFeedback);
  const addFeedback = useApp((s) => s.addFeedback);
  const angels = useQuery(() => api.users.angels());
  const projects = useQuery(() => api.projects.list());
  const opps = useQuery(() => api.cup.opportunities());
  const finalists = (projects.data ?? []).filter((p) => p.finalist);
  const pending = feedback.filter((f) => f.source === 'ai' && f.status === 'pending');

  return (
    <Screen>
      <PageHeader overline="Founders League → Hubble · Marketplace" title="Круг бизнес-ангелиц" subtitle="Предпринимательницы и инвесторки: 30-минутные офис-часы, «Приз бизнес-ангелиц» на Demo Day и поддержка после Cup." right={<DemoBadge />} />

      {role === 'angel' && (
        <Card tone="soft" style={{ gap: space.sm }}>
          <Overline>Вы вошли как бизнес-ангелица · Жулдыз К. (демо)</Overline>
          <H3>Советы ИИ ждут подтверждения человеком: {pending.length}</H3>
          {pending.length === 0 && <Small>Новых советов нет. Совет ИИ становится «рекомендованным» только после вашего подтверждения.</Small>}
          {pending.map((f) => (
            <Row key={f.id} gap={10} wrap>
              <Badge label="ИИ" bg={c.surface} color={c.info} />
              <Small style={{ flex: 1, minWidth: 200 }}>{f.text}</Small>
              <Button small icon={CheckCircle2} label="Подтвердить" onPress={() => confirm(f.id, 'Жулдыз К., бизнес-ангелица')} />
            </Row>
          ))}
          <Row gap={8} wrap>
            <Button small variant="ghost" label="Оставить свой совет Айгерим" onPress={() => addFeedback({ id: 'angel-1', source: 'angel', author: 'Жулдыз К., бизнес-ангелица', text: 'Продавайте школе, а не учителю: решение о покупке принимает завуч.', status: 'human' })} />
            <Button small variant="soft" label="Открыть Quality Coach" onPress={() => router.push('/quality')} />
          </Row>
        </Card>
      )}

      {angels.loading ? <Loading /> : angels.error ? <ErrorState message={angels.error} onRetry={angels.retry} /> : (
        <Grid cols={3}>
          {angels.data!.map((a) => {
            const b = bookings.find((x) => x.angelId === a.id);
            return (
              <Card key={a.id} style={{ gap: 8 }}>
                <Row gap={10}><Avatar initials={a.initials} color={palette.gold700} size={44} /><View style={{ flex: 1 }}><BodyStrong>{a.name}</BodyStrong><Caption>{a.title}</Caption></View></Row>
                <Row wrap gap={6}>{a.focus.map((f) => <Badge key={f} label={f} />)}<Badge label={a.city} bg={c.primarySoft} color={c.primary} /></Row>
                <Small>{a.bio}</Small>
                <Caption>Офис-часы · 30 минут</Caption>
                <Row wrap gap={6}>{a.slots.map((s) => <Chip key={s} label={s} active={b?.slot === s} onPress={() => book(a.id, s)} />)}</Row>
                {b && <Badge label={`✓ Записаны: ${b.slot}`} bg="rgba(31,138,91,0.12)" color={c.success} />}
              </Card>
            );
          })}
        </Grid>
      )}

      <Card style={{ gap: space.md }}>
        <Row gap={8}><Heart size={20} color={c.primary} /><View><Overline>Demo Day · National Founder Cup</Overline><H3>Приз бизнес-ангелиц</H3></View></Row>
        <Small>Голосуют ангелицы, среди всех финалистов. Это дополнительный приз — основная оценка жюри не меняется.</Small>
        {projects.loading ? <Loading /> : (
          <Grid cols={3}>
            {finalists.map((p) => (
              <Pressable key={p.id} accessibilityRole="radio" accessibilityState={{ checked: vote === p.id }} onPress={() => setVote(p.id)} style={{ padding: space.md, borderRadius: radius.lg, borderWidth: 2, borderColor: vote === p.id ? c.primary : c.border, backgroundColor: c.surface, gap: 4, minHeight: 44 }}>
                <BodyStrong>{p.title}</BodyStrong>
                <Small>{p.tagline}</Small>
                <Caption>{p.city}</Caption>
                {vote === p.id && <Badge label="Ваш голос ✓" bg={c.primarySoft} color={c.primary} />}
              </Pressable>
            ))}
          </Grid>
        )}
      </Card>

      <Grid cols={2}>
        <Card style={{ gap: space.sm }}>
          <Row gap={8}><Rocket size={20} color={c.hubble} /><H3>После Cup · подборка Hubble</H3></Row>
          {opps.loading ? <Loading /> : opps.data?.map((o) => (
            <Row key={o.id} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border, justifyContent: 'space-between' }} wrap>
              <View style={{ flex: 1, minWidth: 180 }}><BodyStrong>{o.title}</BodyStrong><Caption>до {o.deadline}{o.amount ? ` · ${o.amount}` : ''}</Caption></View>
              <Badge label={o.kind} bg="rgba(46,125,79,0.12)" color={c.hubble} />
            </Row>
          ))}
        </Card>
        <Card style={{ gap: space.sm }}>
          <Row gap={8}><CalendarCheck size={20} color={c.primary} /><H3>Трекер «через 3 месяца»</H3></Row>
          {([['ipToo', 'Открыто ИП / ТОО'], ['firstClient', 'Первый платящий клиент'], ['secondInterview', 'Повторная встреча с ангелицей']] as const).map(([k, l]) => (
            <Pressable key={k} accessibilityRole="checkbox" accessibilityState={{ checked: tracker[k] }} onPress={() => setTracker({ [k]: !tracker[k] })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
              <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: tracker[k] ? c.success : c.textMuted, backgroundColor: tracker[k] ? c.success : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{tracker[k] && <Text style={{ color: '#fff', fontFamily: fonts.bodyBold }}>✓</Text>}</View>
              <Text style={[T.body, { color: c.text }]}>{l}</Text>
            </Pressable>
          ))}
          <Caption>Метрика пилота: доля финалисток, открывших бизнес через 3 месяца.</Caption>
        </Card>
      </Grid>
      <Row gap={8}><Gem size={16} color={c.textMuted} /><Caption>Все ангелицы, проекты и возможности — вымышленные демо-данные.</Caption></Row>
    </Screen>
  );
}
