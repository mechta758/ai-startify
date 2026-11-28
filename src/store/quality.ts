/**
 * Quality Coach: оценка паспорта по рубрике (та же, что у экспертов National Founder Cup — в демо условная,
 * в проде загружается через CupAPI.rubric()). 5 критериев × 20 баллов = 100.
 * Детерминированные правила — работают офлайн; LLM может дать развёрнутый разбор поверх.
 */
import type { Passport } from '@/data/types';

export type CriterionKey = 'problem' | 'solution' | 'market' | 'model' | 'team';
export const CRITERIA: { key: CriterionKey; label: string }[] = [
  { key: 'problem', label: 'Проблема' },
  { key: 'solution', label: 'Решение' },
  { key: 'market', label: 'Рынок и аудитория' },
  { key: 'model', label: 'Бизнес-модель' },
  { key: 'team', label: 'Команда' },
];

export interface Evidence {
  interviews: number;
  prototype: boolean;
  peerReview: boolean;
  teamConfirmed: boolean;
}

export interface CriterionScore { key: CriterionKey; label: string; score: number; why: string }

export interface PassportVersion {
  v: number;
  date: string;
  score: number;
  breakdown: Record<CriterionKey, number>;
  changes: string[];
  mechanic: string; // какая механика BIRGE помогла
}

export type FeedbackSource = 'ai' | 'peer' | 'angel';
export interface FeedbackItem {
  id: string;
  source: FeedbackSource;
  author: string;
  text: string;
  /** Совет ИИ становится «рекомендованным» только после подтверждения человеком. */
  status: 'pending' | 'recommended' | 'human';
  confirmedBy?: string;
}

const num = (s: string) => /\d/.test(s);
const len = (s: string) => s.trim().length;
const clamp = (n: number) => Math.max(0, Math.min(20, n));

export function scorePassport(p: Passport, e: Evidence): CriterionScore[] {
  const problem = clamp((len(p.problem) >= 40 ? 8 : len(p.problem) >= 12 ? 4 : 0) + (num(p.problem) ? 3 : 0) + (e.interviews >= 5 ? 6 : e.interviews >= 1 ? 3 : 0) + (e.peerReview ? 2 : 0));
  const solution = clamp((len(p.solution) >= 40 ? 8 : len(p.solution) >= 12 ? 4 : 0) + (e.prototype ? 4 : 0) + (num(p.value) ? 3 : len(p.value) >= 12 ? 1 : 0) + (e.peerReview ? 1 : 0));
  const market = clamp((len(p.audience) >= 30 ? 7 : len(p.audience) >= 12 ? 4 : 0) + (num(p.audience) ? 4 : 0) + (e.interviews >= 5 ? 5 : e.interviews >= 1 ? 2 : 0));
  const model = clamp((len(p.model) >= 20 ? 7 : len(p.model) >= 8 ? 3 : 0) + (/[₸$]|тг|тенге/.test(p.model) && num(p.model) ? 5 : 0) + (/пилот|подписк|комисси/i.test(p.model) ? 2 : 0));
  const team = clamp((len(p.team) >= 20 ? 7 : len(p.team) >= 8 ? 3 : 0) + (e.teamConfirmed ? 8 : /разработ/i.test(p.team) && !/ищем/i.test(p.team) ? 3 : 0) + (len(p.team) > 0 ? 1 : 0));
  const why: Record<CriterionKey, string> = {
    problem: e.interviews >= 5 ? 'Боль подтверждена интервью с клиентами, есть цифры.' : 'Боль описана, но не подтверждена интервью — эксперты попросят доказательства.',
    solution: e.prototype ? 'Есть прототип и измеримая ценность.' : 'Решение описано словами — нет прототипа или демо.',
    market: num(p.audience) ? 'Аудитория сегментирована и посчитана.' : 'Не указано, сколько таких клиентов и кто платит.',
    model: /[₸$]|тенге/.test(p.model) ? 'Понятно, кто платит и сколько.' : 'Нет цены и плательщика.',
    team: e.teamConfirmed ? 'Команда закрывает идею, продажи и разработку.' : 'В команде нет человека, который соберёт продукт.',
  };
  const s: Record<CriterionKey, number> = { problem, solution, market, model, team };
  return CRITERIA.map((c) => ({ key: c.key, label: c.label, score: s[c.key], why: why[c.key] }));
}

export const total = (cs: CriterionScore[]) => cs.reduce((n, c) => n + c.score, 0);

/** 3 слабых места → ОДНО конкретное следующее действие (без длинных списков). */
export function nextAction(cs: CriterionScore[], e: Evidence): { weak: CriterionScore[]; action: string; detail: string[] } {
  const weak = [...cs].sort((a, b) => a.score - b.score).slice(0, 3);
  if (e.interviews < 5)
    return {
      weak,
      action: 'Проведи 5 интервью с учителями начальных классов на этой неделе',
      detail: [
        'Расскажите, как вы проверяли тетради на прошлой неделе — сколько это заняло?',
        'Что самое неприятное в проверке? Почему?',
        'Пробовали ли вы что-то, чтобы ускорить проверку? Что не сработало?',
        'Если бы проверка занимала вдвое меньше времени — на что вы бы его потратили?',
        'Кто в школе решает, какие сервисы покупать учителям?',
      ],
    };
  if (!e.prototype) return { weak, action: 'Собери кликабельный прототип за 2 дня и покажи его 3 учителям', detail: ['Один экран: фото тетради → список ошибок → отзыв ученику.', 'Запиши, где учитель сомневается.'] };
  if (!e.teamConfirmed) return { weak, action: 'Подтверди команду после пробного спринта в Co-founder Match', detail: ['Разработчик закрывает самый слабый критерий «Команда».'] };
  return { weak, action: 'Добавь цену и плательщика в бизнес-модель и проверь её в 3 школах', detail: ['Спроси завуча: сколько школа платит за похожие сервисы?'] };
}

/** Демо: история версий проекта Айгерим 54 → 68 → 81. */
export const DEMO_VERSIONS: PassportVersion[] = [
  { v: 1, date: '2026-10-20', score: 54, breakdown: { problem: 13, solution: 9, market: 11, model: 12, team: 9 }, mechanic: 'AI-ментор: первый результат за 15 минут', changes: ['Черновик «Проблемы» и «Аудитории» собран ИИ-ментором', 'Решение описано в общих словах', 'Цена указана без плательщика, разработчика нет'] },
  { v: 2, date: '2026-11-03', score: 68, breakdown: { problem: 19, solution: 12, market: 16, model: 12, team: 9 }, mechanic: 'Peer review сквада + 5 интервью в пробном спринте', changes: ['+5 интервью с учителями: боль подтверждена цифрой «6–8 часов в неделю»', 'Аудитория посчитана: 4–6 классов по 25 учеников на учителя', 'Peer review «Ұшқын»: «добавьте цифры из интервью»'] },
  { v: 3, date: '2026-11-24', score: 81, breakdown: { problem: 19, solution: 16, market: 16, model: 14, team: 16 }, mechanic: 'Co-founder Match + офис-часы с бизнес-ангелицей', changes: ['Прототип: фото тетради → разбор ошибок', 'Цена 1 500 ₸ за учителя в месяц, пилот 1 месяц', 'Разработчик Арсен в команде (пробный спринт пройден)'] },
];

export const DEMO_FEEDBACK: FeedbackItem[] = [
  { id: 'f1', source: 'ai', author: 'AI-анализ', text: 'Добавьте цену и кто платит: учитель или школа. Без этого критерий «Бизнес-модель» ниже 10.', status: 'recommended', confirmedBy: 'Жулдыз К., бизнес-ангелица' },
  { id: 'f2', source: 'peer', author: 'Сквад «Ұшқын»', text: 'Сильная проблема. Добавьте цифры по экономии времени из интервью.', status: 'human' },
  { id: 'f3', source: 'angel', author: 'Жулдыз К., бизнес-ангелица', text: 'Продавайте школе, а не учителю: решение о покупке принимает завуч.', status: 'human' },
  { id: 'f4', source: 'ai', author: 'AI-анализ', text: 'Покажите удержание: сколько учителей продолжили пользоваться после недели пилота.', status: 'pending' },
];
