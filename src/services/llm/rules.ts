/**
 * Детерминированный fallback без сети и ключа: классификация по ключевым словам + шаблоны.
 * Демо не падает на Wi-Fi площадки.
 */
import type { PitchResult } from '@/data/types';
import { PITCH_QUESTIONS } from '@/data/demo';
import type { MentorDraftInput, MirrorRun } from '../types';

const PREVENTION = ['риск', 'избеж', 'не допуст', 'осторож', 'ошиб', 'минимиз', 'снизит', 'потер', 'защит', 'безопас', 'опас', 'боим', 'угроз', 'стабиль', 'сохран', 'не получ', 'сложно', 'проблем', 'сопротивл', 'гарант', 'следить'];
const PROMOTION = ['рост', 'вырас', 'масштаб', 'рынок', 'рынк', 'выйдем', 'выход', 'регион', 'тысяч', 'клиент', 'выручк', 'доход', 'расшир', 'партнёр', 'партнер', 'возможн', 'достиг', 'цель', 'план', 'увелич', 'привлеч', 'запуст', 'стран', 'лидер', 'каждая', 'приводит'];

const count = (text: string, words: string[]) => words.reduce((n, w) => n + (text.includes(w) ? 1 : 0), 0);

export function classifyAnswer(answer: string): 'promotion' | 'prevention' {
  const t = answer.toLowerCase();
  return count(t, PREVENTION) > count(t, PROMOTION) ? 'prevention' : 'promotion';
}

export function rulesPitch(input: { questionId?: string; question: string; questionType: 'promotion' | 'prevention'; answer: string; project: string }): PitchResult {
  const answer_type = classifyAnswer(input.answer);
  const len = input.answer.trim().split(/\s+/).length;
  const hasNumber = /\d/.test(input.answer);
  let score = 5 + (answer_type === 'promotion' ? 2 : 0) + (hasNumber ? 2 : 0) + (len > 15 && len < 80 ? 1 : 0);
  score = Math.max(1, Math.min(10, score));
  const feedback =
    answer_type === 'prevention'
      ? 'Вы отвечаете в оборонительной рамке: «избежать», «не допустить», «риск». Инвестор запоминает риск, а не возможность. Закройте риск одним предложением и переведите разговор на рост.'
      : hasNumber
        ? 'Сильный ответ в рамке роста: есть конкретика и цифры. Добавьте следующий шаг или метрику через 6 месяцев.'
        : 'Ответ про рост — это хорошо. Добавьте одну цифру (рынок, клиенты, сроки), чтобы ответ стал убедительнее.';
  const q = PITCH_QUESTIONS.find((x) => x.id === input.questionId || x.text === input.question);
  const rewritten_answer = answer_type === 'prevention' ? (q?.rewrite ?? 'Коротко о риске: он закрыт понятным планом. Главное — рост: конкретная цель на 6 месяцев и канал, который её даёт.') : input.answer;
  return { question_type: input.questionType, answer_type, feedback, rewritten_answer, score, source: 'rules' };
}

const clean = (x: string | undefined, fb: string) => {
  const t = (x ?? '').trim().replace(/[.\s]+$/, '') || fb;
  return t;
};
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const low = (t: string) => (/^[А-ЯЁA-Z][а-яёa-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

export function rulesDraft(i: MentorDraftInput): string {
  const who = cap(clean(i.who, 'Люди в моей сфере'));
  return `${who} тратят слишком много сил на одно и то же: ${low(clean(i.pain, 'рутинные задачи'))}. ` +
    `Цена проблемы — ${low(clean(i.cost, 'несколько часов в неделю'))}. ` +
    `Сейчас её решают так: ${low(clean(i.now, 'вручную'))}, и это неудобно. ` +
    `Я знаю это изнутри: ${low(clean(i.role, 'я работаю в этой сфере'))}.`;
}

/** Детерминированный «прогон» для зеркального теста без ключа (для gender-blind имён нет → одинаковый результат). */
export function rulesMirror(founder: string | null): MirrorRun {
  return { riskShare: 36, readiness: 75, invest: 24000, decision: founder ? 'Следующий раунд' : 'Следующий раунд' };
}
