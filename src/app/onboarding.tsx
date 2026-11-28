import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Info } from 'lucide-react-native';
import { Field, SPHERE_ICONS } from '@/components/form';
import { BodyStrong, Button, Caption, Card, Chip, DemoBadge, Grid, PageHeader, Row, Screen, Small, SourceNote } from '@/components/ui';
import { space } from '@/theme';
import { CITIES, SPHERES } from '@/data/demo';
import { useApp } from '@/store/app';
import type { City, Gender, Sphere } from '@/data/types';

export default function Onboarding() {
  const params = useLocalSearchParams<{ invite?: string; ws?: string }>();
  const me = useApp((s) => s.me);
  const register = useApp((s) => s.register);
  const [name, setName] = useState(me.name);
  const [city, setCity] = useState<City>(me.city);
  const [gender, setGender] = useState<Gender | null>(me.gender);
  const [sphere, setSphere] = useState<Sphere | null>(me.sphere ?? 'education');
  const ws = params.ws ?? 'KAZNPU-PED';

  const submit = () => {
    register({ name: name.trim() || 'Айгерим', city, gender, sphere, invitedBy: params.invite, workshopCode: ws });
    router.replace('/squad?welcome=1');
  };

  return (
    <Screen>
      <PageHeader overline="Регистрация · AI Startify" title="Начнём за 1 минуту" subtitle="Предпринимательство — навык, а не пол. ИИ — легальный рабочий инструмент: им пользуются и студенты, и основатели." right={<DemoBadge />} />
      {params.invite ? (
        <Card tone="soft"><BodyStrong>Тебя пригласила Дильназ в сквад «Қадам» 👋</BodyStrong><Small>После регистрации вы окажетесь в одном скваде и увидите общий прогресс.</Small></Card>
      ) : (
        <Card tone="soft"><BodyStrong>Ты пришла с воркшопа: КазНПУ · Педагогический факультет</BodyStrong><Small>Метка факультета {ws} — амбассадорка увидит, что воркшоп сработал.</Small></Card>
      )}
      <Grid cols={2}>
        <Card style={{ gap: space.md }}>
          <Field label="Как тебя зовут" value={name} onChangeText={setName} placeholder="Имя" />
          <View style={{ gap: 6 }}>
            <Caption>Город</Caption>
            <Row wrap gap={8}>{CITIES.map((x) => <Chip key={x} label={x} active={city === x} onPress={() => setCity(x)} />)}</Row>
          </View>
          <View style={{ gap: 6 }}>
            <Caption>Сфера, которую ты знаешь изнутри (учёба, работа, жизнь)</Caption>
            <Row wrap gap={8}>{SPHERES.map((s) => <Chip key={s.key} label={s.label} icon={SPHERE_ICONS[s.key]} active={sphere === s.key} onPress={() => setSphere(s.key)} />)}</Row>
          </View>
        </Card>
        <Card style={{ gap: space.md }}>
          <View style={{ gap: 6 }}>
            <Caption>Пол — необязательно</Caption>
            <Row wrap gap={8}>
              <Chip label="Женский" active={gender === 'f'} onPress={() => setGender('f')} />
              <Chip label="Мужской" active={gender === 'm'} onPress={() => setGender('m')} />
              <Chip label="Не указывать" active={gender === 'x' || gender === null} onPress={() => setGender('x')} />
            </Row>
          </View>
          <Row align="flex-start" gap={8}>
            <Info size={16} color="#8F6418" />
            <Small>Зачем мы спрашиваем: только для агрегированной аналитики воронки (сколько девушек доходит до финала). Эксперты National Founder Cup пол не видят — отбор анонимный, критерии одинаковые для всех.</Small>
          </Row>
          <Button label="Зарегистрироваться" onPress={submit} full />
          <Caption>Нажимая, ты соглашаешься с условиями AI Startify. Демо: данные хранятся только на этом устройстве.</Caption>
        </Card>
      </Grid>
      <SourceNote label="Почему так" text="Простая регистрация и приглашение подруги снижают барьер входа; сфера нужна, чтобы ИИ-ментор начал с проблемы из твоей жизни, а не с абстрактной «идеи стартапа»." />
    </Screen>
  );
}
