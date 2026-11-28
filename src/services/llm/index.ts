/**
 * LLMService: клиент → серверный прокси /api/llm (ключ только на сервере).
 * Порядок: живой ответ модели (валидация zod) → кэш заранее сгенерированных ответов → правила.
 */
import { Platform } from 'react-native';
import { PITCH_QUESTIONS } from '@/data/demo';
import type { PitchResult } from '@/data/types';
import type { LLMService, MirrorRun } from '../types';
import { DraftSchema, MirrorSchema, PitchSchema, type LLMTask } from './schema';
import { rulesDraft, rulesMirror, rulesPitch } from './rules';

const BASE = process.env.EXPO_PUBLIC_API_BASE || (Platform.OS === 'web' ? '' : 'https://birge-aistartify.vercel.app');
const TIMEOUT = 12000;

async function call(task: LLMTask, input: unknown): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const r = await fetch(`${BASE}/api/llm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, input }),
      signal: ctrl.signal,
    });
    if (!r.ok) throw new Error(`proxy ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

/** Кэш: заранее подготовленные разборы демо-ответов (работают офлайн). */
const PITCH_CACHE: Record<string, Omit<PitchResult, 'source'>> = {
  [PITCH_QUESTIONS[1].demoAnswer]: {
    question_type: 'prevention',
    answer_type: 'prevention',
    score: 4,
    feedback: 'Вопрос был про риск, и ответ остался в рамке риска: «не допустить», «осторожно», «минимизировать». У инвестора остаётся образ хрупкого проекта. Закройте риск одной фразой и переведите разговор на рост.',
    rewritten_answer: PITCH_QUESTIONS[1].rewrite,
  },
  [PITCH_QUESTIONS[2].demoAnswer]: {
    question_type: 'prevention',
    answer_type: 'prevention',
    score: 4,
    feedback: 'Ответ подтверждает опасение инвестора. Покажите, что сопротивление — это уже решённая задача, и сразу назовите драйвер роста.',
    rewritten_answer: PITCH_QUESTIONS[2].rewrite,
  },
};

export const llm: LLMService = {
  async analyzePitch(input) {
    try {
      const raw = await call('pitch', input);
      const parsed = PitchSchema.safeParse(raw);
      if (parsed.success) return { ...parsed.data, source: 'llm' };
    } catch {
      /* fallback ниже */
    }
    const cached = PITCH_CACHE[input.answer.trim()];
    if (cached) return { ...cached, source: 'cache' };
    return rulesPitch(input);
  },

  async problemDraft(input) {
    try {
      const raw = await call('draft', input);
      const parsed = DraftSchema.safeParse(raw);
      if (parsed.success) return { text: parsed.data.problem_draft, source: 'llm' };
    } catch {
      /* fallback */
    }
    return { text: rulesDraft(input), source: 'rules' };
  },

  async mirrorRun(input) {
    try {
      const raw = await call('mirror', input);
      const p = MirrorSchema.safeParse(raw);
      if (p.success) {
        const risk = p.data.questions.filter((q) => q.type === 'prevention').length / p.data.questions.length;
        const run: MirrorRun = { riskShare: Math.round(risk * 100), readiness: Math.round(p.data.readiness), invest: Math.round(p.data.recommended_investment_usd), decision: p.data.decision };
        return { ...run, source: 'llm' };
      }
    } catch {
      /* fallback */
    }
    return { ...rulesMirror(input.founder), source: 'rules' };
  },

  async health() {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 4000);
      const r = await fetch(`${BASE}/api/llm`, { signal: ctrl.signal });
      clearTimeout(t);
      if (!r.ok) return { live: false };
      const j = (await r.json()) as { live?: boolean; model?: string };
      return { live: !!j.live, model: j.model };
    } catch {
      return { live: false };
    }
  },
};
