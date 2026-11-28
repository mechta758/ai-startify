import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Check, CheckCircle2, Handshake, MessageCircle, Rocket } from 'lucide-react-native';
import { Avatar, Badge, BodyStrong, Button, Caption, Card, Chip, DemoBadge, ErrorState, Grid, H3, Loading, Overline, PageHeader, ProgressBar, Row, Screen, Small, SourceNote, useQuery } from '@/components/ui';
import { fonts, palette, radius, space, type as T, useLayout, useTheme } from '@/theme';
import { SOURCES, SPHERES } from '@/data/demo';
import { useApp } from '@/store/app';
import { api } from '@/services';
import type { Candidate, SkillRole } from '@/data/types';

const ROLE_LABEL: Record<SkillRole, string> = { idea: 'Идея', dev: 'Разработка', design: 'Дизайн', sales: 'Продажи' };
const COMPLEMENT: Record<SkillRole, SkillRole[]> = { idea: ['dev', 'design', 'sales'], dev: ['idea', 'sales', 'design'], design: ['dev', 'idea'], sales: ['dev', 'idea'] };

const TASKS = ['Интервью 1: учитель начальных классов', 'Интервью 2: учитель математики', 'Интервью 3: завуч частной школы', 'Интервью 4: учитель казахского языка', 'Интервью 5: родитель ученика', 'Общий вывод: 3 главных инсайта', 'Демо-созвон: решение о команде'];

function fit(me: { skillRole: SkillRole; city: string; sphere: string | null; hoursPerWeek: number }, c: Candidate) {
  let s = 0;
  const why: string[] = [];
  const comp = COMPLEMENT[me.skillRole].indexOf(c.role);
  if (comp === 0) { s += 50; why.push(`Закрывает самый нужный тебе навык — ${ROLE_LABEL[c.role].toLowerCase()}`); } else if (comp > 0) { s += 30; why.push(`Дополняет: ${ROLE_LABEL[c.role].toLowerCase()}`); } else why.push('Похожая роль — меньше пользы для команды');
  if (c.sphere === me.sphere) { s += 20; why.push('Интересуется той же сферой'); }
  if (c.city === me.city) { s += 15; why.push(`Тоже в г. ${c.city} — можно встречаться`); }
  if (Math.abs(c.hoursPerWeek - me.hoursPerWeek) <= 3) { s += 15; why.push(`Свободное время совпадает: ~${c.hoursPerWeek} ч/нед`); }
  return { score: Math.min(99, s), why };
}

export default function Match() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const me = useApp((s) => s.me);
  const match = useApp((s) => s.match);
  const setMatch = useApp((s) => s.setMatch);
  const list = useQuery(() => api.users.candidates());
  const ranked = (list.data ?? []).map((x) => ({ x, ...fit(me, x) })).sort((a, b) => b.score - a.score);
  const partner = list.data?.find((x) => x.id === match.sprintWith);
  const done = match.sprintTasks.filter(Boolean).length;

  return (
    <Screen>
      <PageHeader overline="Incubator · Co-founder Match" title="Найди со-основателя" subtitle="Подбор по дополняющим навыкам, сфере, городу и свободному времени. Сначала — пробный спринт на 7 дней, потом решение о команде." right={<DemoBadge />} />
      <Card style={{ gap: space.sm }}>
        <Row wrap gap={8}>
          <BodyStrong>Моя роль:</BodyStrong>
          {(Object.keys(ROLE_LABEL) as SkillRole[]).map((r) => <Chip key={r} label={ROLE_LABEL[r]} active={me.skillRole === r} onPress={() => useApp.getState().setMe({ skillRole: r })} />)}
        </Row>
        <Caption>Сфера: {SPHERES.find((s) => s.key === me.sphere)?.label ?? 'Образование'} · {me.city} · {me.hoursPerWeek} ч/нед · ищем: {COMPLEMENT[me.skillRole].map((r) => ROLE_LABEL[r].toLowerCase()).join(', ')}</Caption>
      </Card>

      {partner ? (
        <Card style={{ gap: space.md }}>
          <Row style={{ justifyContent: 'space-between' }} wrap>
            <Row gap={12}>
              <Avatar initials={partner.initials} color={palette.navy500} size={44} />
              <View><Overline>Пробный спринт · 7 дней</Overline><H3>Ты + {partner.name}: «5 интервью с клиентами»</H3></View>
            </Row>
            <Badge label={`${done} / 7`} bg={c.primarySoft} color={c.primary} />
          </Row>
          <ProgressBar value={(done / 7) * 100} />
          <View style={{ gap: 6 }}>
            {TASKS.map((t, i) => (
              <Pressable key={t} accessibilityRole="checkbox" accessibilityState={{ checked: match.sprintTasks[i] }} onPress={() => setMatch({ sprintTasks: match.sprintTasks.map((v, j) => (j === i ? !v : v)) })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 10, borderRadius: radius.md, backgroundColor: match.sprintTasks[i] ? 'rgba(31,138,91,0.08)' : c.surfaceAlt }}>
                <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: match.sprintTasks[i] ? c.success : c.textMuted, backgroundColor: match.sprintTasks[i] ? c.success : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{match.sprintTasks[i] && <Check size={14} color="#fff" />}</View>
                <Text style={[T.small, { color: c.text, textDecorationLine: match.sprintTasks[i] ? 'line-through' : 'none' }]}>День {i + 1}. {t}</Text>
              </Pressable>
            ))}
          </View>
          <Row wrap gap={8}>
            <Button small variant="soft" label="Демо: отметить все" onPress={() => setMatch({ sprintTasks: TASKS.map(() => true) })} />
            {match.teamConfirmed ? (
              <Badge label="✓ Команда подтверждена — раздел «Команда» обновлён" bg="rgba(31,138,91,0.12)" color={c.success} />
            ) : (
              <Button icon={CheckCircle2} label="Подтвердить команду" disabled={done < 5} onPress={() => { setMatch({ teamConfirmed: true }); useApp.getState().setPassportField('team', `${me.name} — идея и методика, ${partner.name} — разработчик (${partner.skills.join(', ')}), Дильназ — продажи в школы.`); }} />
            )}
            {match.teamConfirmed && <Button small variant="ghost" label="К паспорту" onPress={() => router.push('/passport')} />}
          </Row>
          {done < 5 && <Caption>Подтвердить команду можно после 5 интервью — так решение основано на совместной работе, а не на симпатии.</Caption>}
        </Card>
      ) : null}

      {list.loading ? <Loading label="Подбираем партнёров…" /> : list.error ? <ErrorState message={list.error} onRetry={list.retry} /> : (
        <Grid cols={isWide ? 3 : 2}>
          {ranked.map(({ x, score, why }) => {
            const sent = match.introSent.includes(x.id);
            return (
              <Card key={x.id} style={{ gap: 8 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Row gap={10}><Avatar initials={x.initials} color={palette.navy500} size={42} /><View><BodyStrong>{x.name}</BodyStrong><Caption>{ROLE_LABEL[x.role]} · {x.city}</Caption></View></Row>
                  <Text style={{ fontFamily: fonts.display, fontSize: 26, color: score >= 70 ? c.success : c.textMuted }}>{score}%</Text>
                </Row>
                <Row wrap gap={6}>{x.skills.map((s) => <Badge key={s} label={s} />)}</Row>
                <Small>{x.about}</Small>
                <View style={{ gap: 2 }}>
                  <Caption>Почему именно {x.name}:</Caption>
                  {why.map((w) => <Small key={w}>• {w}</Small>)}
                </View>
                <Row gap={8} wrap>
                  <Button small variant={sent ? 'soft' : 'primary'} icon={MessageCircle} label={sent ? 'Интро отправлено ✓' : 'Интро внутри платформы'} onPress={() => setMatch({ introSent: [...new Set([...match.introSent, x.id])] })} />
                  {sent && !match.sprintWith && <Button small variant="ghost" icon={Rocket} label="Начать спринт" onPress={() => setMatch({ sprintWith: x.id })} />}
                </Row>
              </Card>
            );
          })}
        </Grid>
      )}
      <SourceNote text={SOURCES.healy} />
      <Row gap={8}><Handshake size={16} color={c.textMuted} /><Caption>Все кандидаты — вымышленные демо-профили.</Caption></Row>
    </Screen>
  );
}
