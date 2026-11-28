import { Text, View } from 'react-native';
import { CheckCircle2, CircleAlert, CircleX, FlaskConical } from 'lucide-react-native';
import { KPI } from '@/components/charts';
import { Badge, BodyStrong, Caption, Card, Grid, H3, Overline, PageHeader, ProgressBar, Row, Screen, Small } from '@/components/ui';
import { fonts, radius, space, type as T, useLayout, useTheme } from '@/theme';
import { HYPOTHESES, SURVEY } from '@/data/survey';

function HBars({ items, color }: { items: { label: string; n: number; pct: number }[]; color: string }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 10 }}>
      {items.map((i) => (
        <View key={i.label} style={{ gap: 4 }}>
          <Row style={{ justifyContent: 'space-between' }} align="flex-start">
            <Small style={{ flex: 1, color: c.text }}>{i.label}</Small>
            <Text style={[T.small, { color: c.text, fontFamily: fonts.bodyBold }]}>{i.n} · {i.pct}%</Text>
          </Row>
          <ProgressBar value={i.pct} color={color} />
        </View>
      ))}
    </View>
  );
}

export default function Research() {
  const { c } = useTheme();
  const { isWide } = useLayout();
  const S = SURVEY;
  const icon = { yes: <CheckCircle2 size={18} color={c.success} />, no: <CircleX size={18} color={c.danger} />, partial: <CircleAlert size={18} color={c.warning} /> };
  return (
    <Screen>
      <PageHeader overline="BIRGE · проверка гипотез" title={`Мы проверили гипотезы: n = ${S.n}`} subtitle={`Опрос участников кейс-чемпионата SDG Legion AlmaU, ${S.date}. n = ${S.n}, из них девушек ${S.female}.`} right={<Badge label="реальные данные опроса" bg="rgba(31,138,91,0.12)" color={c.success} />} />
      <Card tone="grey" style={{ gap: 4 }}>
        <Row gap={8}><FlaskConical size={18} color={c.accent} /><BodyStrong>Ограничения выборки</BodyStrong></Row>
        <Small>Удобная (convenience) выборка, не репрезентативна: это студенты, которые уже пришли на кейс-чемпионат. Сравнить по полу нельзя: мужчин {S.male}, ещё {S.noGender} человека пол не указали. Поэтому ниже — цифры по девушкам (n = {S.female}).</Small>
      </Card>

      <Card style={{ gap: space.md }}>
        <Overline>Главный результат · девушки, n = {S.female}</Overline>
        <H3>Opt-in против авто-заявки (opt-out)</H3>
        {[
          { label: '«Подам заявку сама» (да + скорее да)', v: S.optIn, color: c.male },
          { label: '«Останусь, если платформа заявит сама» (останусь + скорее останусь)', v: S.optOut, color: c.primary },
        ].map((r) => (
          <View key={r.label} style={{ gap: 6 }}>
            <Row style={{ justifyContent: 'space-between' }} align="flex-end">
              <Small style={{ flex: 1, color: c.text }}>{r.label}</Small>
              <Text style={{ fontFamily: fonts.display, fontSize: 34, color: r.color }}>{r.v.pct}%<Text style={[T.small, { color: c.textMuted }]}>  {r.v.yes}/{r.v.of}</Text></Text>
            </Row>
            <View style={{ height: 30, borderRadius: radius.sm, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
              <View style={{ width: `${r.v.pct}%`, height: '100%', backgroundColor: r.color }} />
            </View>
          </View>
        ))}
        <Small>{S.switched} из {S.female} сменили «скорее нет» на «останусь». Гипотеза He, Kang, Lacetera (PNAS, 2021) подтвердилась на нашей выборке.</Small>
        <Caption>Ограничение: оба ответа давал один и тот же человек, сценарий гипотетический. По всей выборке (n = {S.n}): opt-in — {S.all.optIn.yes}/{S.n} ({S.all.optIn.pct}%), opt-out — {S.all.optOut.yes}/{S.n} ({S.all.optOut.pct}%).</Caption>
      </Card>

      <Grid cols={2}>
        <Card style={{ gap: space.md }}>
          <Overline>Барьеры · до 2 ответов</Overline>
          <HBars items={S.barriers} color={c.warning} />
        </Card>
        <Card style={{ gap: space.md }}>
          <Overline>Что помогло бы · до 2 ответов</Overline>
          <HBars items={S.helps} color={c.success} />
        </Card>
      </Grid>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        <KPI label="Пользуются ИИ каждый день" value={`${S.aiFreq[0].pct}%`} sub={`${S.aiFreq[0].n} из ${S.female}; несколько раз в неделю — ${S.aiFreq[1].pct}%, редко — ${S.aiFreq[2].pct}%`} />
        <KPI label="Уверенность «сделаю проект с ИИ»" value={`${String(S.aiConfidence.mean).replace('.', ',')} / 5`} sub={`4–5 баллов: ${S.aiConfidence.high} из ${S.female}`} />
        <KPI label="«Tech — скорее для мужчин»" value={`${String(S.stereotype.mean).replace('.', ',')} / 5`} sub={`согласны (4–5): ${S.stereotype.agree} из ${S.female} (${S.stereotype.pct}%)`} />
        <KPI label="Лично знают основательницу tech-стартапа" value={`${S.knowFounder.pct}%`} sub={`${S.knowFounder.n} из ${S.female}`} color={c.primary} />
      </View>

      <Card style={{ gap: 6 }}>
        <Overline>Опыт участия в конкурсах · n = {S.female}</Overline>
        <Row wrap gap={8}>{S.experience.map((e) => <Badge key={e.label} label={`${e.label}: ${e.n}`} />)}</Row>
      </Card>

      <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
        <View style={{ padding: space.lg, paddingBottom: space.sm }}><Overline>Гипотеза → результат → что изменили в решении</Overline></View>
        {isWide && (
          <Row style={{ paddingHorizontal: space.lg, paddingVertical: 8, backgroundColor: c.surfaceAlt }}>
            <Caption style={{ flex: 1.2 }}>Гипотеза</Caption><Caption style={{ flex: 1.2 }}>Результат на выборке</Caption><Caption style={{ flex: 1.4 }}>Решение</Caption>
          </Row>
        )}
        {HYPOTHESES.map((h) => (
          <View key={h.h} style={{ flexDirection: isWide ? 'row' : 'column', gap: isWide ? 0 : 4, paddingHorizontal: space.lg, paddingVertical: 12, borderTopWidth: 1, borderTopColor: c.border }}>
            <BodyStrong style={{ flex: 1.2, fontSize: 14 }}>{h.h}</BodyStrong>
            <Row gap={6} align="flex-start" style={{ flex: 1.2 }}>{icon[h.status]}<Small style={{ flex: 1, color: c.text }}>{h.result}</Small></Row>
            <Small style={{ flex: 1.4 }}>{h.decision}</Small>
          </View>
        ))}
      </Card>

      <Card tone="soft" style={{ gap: 4 }}>
        <Overline>Что дальше</Overline>
        <BodyStrong>Месяц 1 пилота: тот же опрос на 300+ человек с квотой по полу и городам (Алматы, Уральск).</BodyStrong>
        <Small>Так проверим, сохраняется ли эффект авто-заявки на репрезентативной выборке и можно ли сравнивать по полу.</Small>
      </Card>
    </Screen>
  );
}
