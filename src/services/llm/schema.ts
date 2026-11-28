import { z } from 'zod';

/** Строгий контракт ответа Pitch Shield. Используется и на сервере (валидация ответа модели), и на клиенте. */
export const PitchSchema = z.object({
  question_type: z.enum(['promotion', 'prevention']),
  answer_type: z.enum(['promotion', 'prevention']),
  feedback: z.string().min(1).max(600),
  rewritten_answer: z.string().min(1).max(900),
  score: z.number().min(0).max(10),
});
export type PitchJSON = z.infer<typeof PitchSchema>;

export const DraftSchema = z.object({ problem_draft: z.string().min(20).max(1200) });

export const MirrorSchema = z.object({
  questions: z.array(z.object({ text: z.string(), type: z.enum(['promotion', 'prevention']) })).min(3).max(8),
  readiness: z.number().min(0).max(100),
  recommended_investment_usd: z.number().min(0).max(1_000_000),
  decision: z.enum(['Инвестировать', 'Следующий раунд', 'Доработать']),
});

export type LLMTask = 'pitch' | 'draft' | 'mirror';
