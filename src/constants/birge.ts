/** Единый источник правды для значений BIRGE. Экраны берут цифры только отсюда. */
export const BIRGE = {
  pilotCities: ['Алматы', 'Уральск'] as const, // пилот только в 2 городах
  promotionRatioTarget: 60, // %
  mirrorGapThresholdPP: 5, // п.п.
  mirrorSchedule: 'после каждого обновления модели или промптов + ежемесячный контрольный прогон',
  readinessRule: 'все 6 разделов паспорта (6 × 12,5%) + пройден peer review (25%) = 100%',
  budgetUSD: 9651,
  budgetLimitUSD: 10000,
  reserveInsideUSD: 877,
  budgetKZT: '4,45 млн ₸',
  funnelBase: { registrations: 1469, projects: 315, applications: 95, finalists: 19 }, // воронка ДЕВУШЕК из каналов BIRGE
  baselineShare: { 'Талдыкорган (участники)': 31.4, 'Уральск (участники)': 16.7, 'Астана (финалисты)': 17.9, 'Шымкент (финалисты)': 20 } as Record<string, number>,
  kpi: { femaleShareParticipants: 35, femaleShareFinalists: 30 }, // целевые ДОЛИ, %
  strongThreshold: 70, // балл по рубрике, «сильная заявка»
  angelTerm: { one: 'бизнес-ангелица', many: 'бизнес-ангелицы', circle: 'Круг бизнес-ангелиц', prize: 'Приз бизнес-ангелиц' },
};
