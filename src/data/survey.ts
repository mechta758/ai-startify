/**
 * Опрос участников кейс-чемпионата SDG Legion AlmaU, 28.11.2026. n = 22, девушек 18.
 * Только агрегаты. Convenience-выборка, не репрезентативна.
 */
export const SURVEY = {
  date: '28.11.2026',
  n: 22,
  female: 18,
  male: 1,
  noGender: 3,
  optIn: { yes: 5, of: 18, pct: 28 },
  optOut: { yes: 18, of: 18, pct: 100 },
  switched: 13,
  all: { optIn: { yes: 8, of: 22, pct: 36 }, optOut: { yes: 21, of: 22, pct: 95 } },
  experience: [
    { label: 'Никогда и не думала', n: 7 },
    { label: 'Думала, но не подала', n: 5 },
    { label: 'Подавала 1 раз', n: 1 },
    { label: 'Несколько раз', n: 5 },
  ],
  barriers: [
    { label: 'Страшно выступать перед жюри', n: 6, pct: 33 },
    { label: 'Не знала о конкурсах', n: 5, pct: 28 },
    { label: 'Нет технического партнёра', n: 4, pct: 22 },
    { label: '«Не готова, подам, когда будет идеально»', n: 4, pct: 22 },
    { label: 'Нет команды', n: 3, pct: 17 },
    { label: 'Нет времени', n: 2, pct: 11 },
    { label: '«Стартапы и IT не для меня»', n: 2, pct: 11 },
  ],
  helps: [
    { label: 'Делать вместе с подругой', n: 8, pct: 44 },
    { label: 'Найти технического сооснователя', n: 8, pct: 44 },
    { label: 'Разбор «3 слабых места → 1 шаг»', n: 7, pct: 39 },
    { label: 'Тренировка ответов инвесторам', n: 6, pct: 33 },
    { label: 'Ментор-предпринимательница', n: 4, pct: 22 },
    { label: 'Гранты и призы', n: 1, pct: 6 },
    { label: 'Задания по 15 минут', n: 1, pct: 6 },
  ],
  aiFreq: [
    { label: 'Каждый день', n: 10, pct: 56 },
    { label: 'Несколько раз в неделю', n: 5, pct: 28 },
    { label: 'Редко', n: 3, pct: 17 },
  ],
  aiConfidence: { mean: 3.5, high: 9 },
  stereotype: { mean: 1.8, agree: 2, pct: 11 },
  knowFounder: { n: 1, pct: 6 },
};

export const HYPOTHESES: { h: string; result: string; status: 'yes' | 'no' | 'partial'; decision: string }[] = [
  { h: 'H5 «подам, когда буду готова» / opt-in', result: 'подтверждена: 28% → 100%', status: 'yes', decision: 'Авто-заявка (opt-out) — ключевая механика' },
  { h: 'Страх выступления перед жюри (новая)', result: 'барьер №1, 33%', status: 'yes', decision: 'Pitch Shield входит в ядро' },
  { h: 'H3 одна, без команды', result: 'как запрос: подруга 44%, сооснователь 44%', status: 'yes', decision: 'Сквад + Co-founder Match' },
  { h: 'Нехватка обратной связи', result: 'запрос на разбор — 39%', status: 'yes', decision: 'Quality Coach «3 слабых места → 1 действие»' },
  { h: 'Нет информации о конкурсах (новая)', result: '28% не знали', status: 'yes', decision: 'Воркшопы амбассадорок + Hubble' },
  { h: 'Нет ролевых моделей', result: 'лично знают только 6%', status: 'yes', decision: 'Круг бизнес-ангелиц' },
  { h: 'H1 стереотип «не для меня»', result: 'не подтверждена: среднее 1,8/5', status: 'no', decision: 'Меньше лозунгов про пол, больше практики. Оговорка: выборка уже мотивированная' },
  { h: 'H2 разрыв в использовании ИИ', result: 'частично: 56% пользуются ежедневно, но уверенность только 3,5/5', status: 'partial', decision: 'Акцент сместили с «ИИ — легально» на качество советов ИИ (Quality Coach + подтверждение человеком)' },
  { h: 'Нехватка времени', result: 'слабо, 11%', status: 'partial', decision: 'Микроформат оставили, но не в ядре' },
];
