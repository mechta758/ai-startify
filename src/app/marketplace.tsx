import { useState } from 'react';
import { View } from 'react-native';
import { Badge, BodyStrong, Caption, Card, Chip, DemoBadge, ErrorState, Grid, Loading, PageHeader, Row, Screen, Small, useQuery } from '@/components/ui';
import { useTheme } from '@/theme';
import { CITIES, SPHERES } from '@/data/demo';
import { api } from '@/services';

export default function Marketplace() {
  const { c } = useTheme();
  const q = useQuery(() => api.projects.list());
  const [city, setCity] = useState<string | null>(null);
  const list = (q.data ?? []).filter((p) => p.passport.problem && (!city || p.city === city));
  return (
    <Screen>
      <PageHeader overline="Incubator · Marketplace" title="Проекты участников" subtitle="Витрина проектов из Startup Passport — для инвесторов, партнёров и будущих со-основателей." right={<DemoBadge />} />
      <Row wrap gap={8}>
        <Chip label="Все города" active={!city} onPress={() => setCity(null)} />
        {CITIES.map((x) => <Chip key={x} label={x} active={city === x} onPress={() => setCity(x)} />)}
      </Row>
      {q.loading ? <Loading /> : q.error ? <ErrorState message={q.error} onRetry={q.retry} /> : list.length === 0 ? (
        <Card tone="grey"><BodyStrong>Нет проектов в этом городе</BodyStrong><Small>Выберите другой город.</Small></Card>
      ) : (
        <Grid cols={3}>
          {list.map((p) => (
            <Card key={p.id} style={{ gap: 6 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Badge label={SPHERES.find((s) => s.key === p.sphere)?.label ?? ''} bg={c.primarySoft} color={c.primary} />
                {p.finalist ? <Badge label="финалист Cup" bg="rgba(215,154,49,0.18)" color={c.accent} /> : null}
              </Row>
              <BodyStrong>{p.title}</BodyStrong>
              <Small>{p.tagline}</Small>
              <View style={{ flex: 1 }} />
              <Row style={{ justifyContent: 'space-between' }}>
                <Caption>{p.city} · {p.owner}</Caption>
                {p.aiScore != null ? <Caption>AI-анализ: {p.aiScore}</Caption> : null}
              </Row>
            </Card>
          ))}
        </Grid>
      )}
      <Caption>Все проекты и имена — вымышленные демо-данные.</Caption>
    </Screen>
  );
}
