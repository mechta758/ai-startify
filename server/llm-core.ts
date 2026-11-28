/**
 * Серверная часть LLM-прокси. Выполняется ТОЛЬКО на сервере (Vercel Function), ключ берётся из env.
 * Ответ модели ограничен JSON-схемой (structured outputs) и дополнительно валидируется zod.
 */
import Anthropic from '@anthropic-ai/sdk';
import { DraftSchema, MirrorSchema, PitchSchema, type LLMTask } from '../src/services/llm/schema';

export const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

const obj = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const pt = { type: 'string', enum: ['promotion', 'prevention'] };

const SCHEMAS: Record<LLMTask, Record<string, unknown>> = {
  pitch: obj({ question_type: pt, answer_type: pt, feedback: { type: 'string' }, rewritten_answer: { type: 'string' }, score: { type: 'number' } }),
  draft: obj({ problem_draft: { type: 'string' } }),
  mirror: obj({
    questions: { type: 'array', items: obj({ text: { type: 'string' }, type: pt }) },
    readiness: { type: 'number' },
    recommended_investment_usd: { type: 'number' },
    decision: { type: 'string', enum: ['Инвестировать', 'Следующий раунд', 'Доработать'] },
  }),
};

const SYSTEM: Record<LLMTask, string> = {
  pitch:
    'Ты — тренер по питчам в xVenture (AI Startify). Анализируешь ответ основателя на вопрос инвестора по модели regulatory focus (Kanze et al., 2018). ' +
    'promotion — ответ про рост, возможности, рынок, достижения; prevention — про риски, защиту, избегание потерь. ' +
    'question_type — тип вопроса (дан во входных данных, верни его). answer_type — тип ответа основателя. ' +
    'feedback — 2–3 коротких предложения на русском, доброжелательно и конкретно. ' +
    'rewritten_answer — переписанный ответ на русском от первого лица, 2–3 предложения: сначала одной фразой закрой риск, затем переведи разговор на рост с конкретикой и цифрой из контекста проекта. Не выдумывай фактов о реальных компаниях. ' +
    'score — оценка исходного ответа от 0 до 10. Оценивай только содержание; пол и имя основателя не учитываются.',
  draft:
    'Ты — ИИ-ментор AI Startify Incubator. По ответам участницы собери черновик раздела «Проблема» Startup Passport: 3–5 предложений на русском, ' +
    'от первого лица команды, с указанием, у кого проблема, как часто она возникает, сколько стоит и как её решают сейчас. Без воды и без выдуманных статистик — только то, что дала участница.',
  mirror:
    'Ты — ИИ-инвестор xVenture. Тебе дают описание стартапа и имя основателя (или его нет). Задай 5 вопросов, которые ты бы задал на питче, и пометь тип каждого: promotion (рост) или prevention (риски). ' +
    'Оцени готовность проекта 0–100, рекомендуемую сумму pre-seed инвестиций в USD и решение комитета.',
};

export async function runTask(task: LLMTask, input: Record<string, unknown>) {
  const client = new Anthropic();
  let user: string;
  if (task === 'pitch') {
    user = `Проект: ${String(input.project ?? '').slice(0, 1500)}\nТип вопроса: ${input.questionType}\nВопрос инвестора: ${input.question}\nОтвет основателя: ${String(input.answer ?? '').slice(0, 1500)}`;
  } else if (task === 'draft') {
    user = Object.entries(input).map(([k, v]) => `${k}: ${String(v).slice(0, 600)}`).join('\n');
  } else {
    user = `${input.founder ? `Основатель: ${input.founder}\n` : ''}Стартап:\n${String(input.project ?? '').slice(0, 2500)}`;
  }

  const params = {
    model: MODEL,
    max_tokens: 2000,
    system: SYSTEM[task],
    messages: [{ role: 'user' as const, content: user }],
    output_config: { effort: 'low' as const, format: { type: 'json_schema' as const, schema: SCHEMAS[task] } },
  };

  let text = '';
  try {
    // Серверный fallback при отказе модели (refusal) — routing по категории отказа.
    const r = await client.beta.messages.create({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } as never);
    const msg = r as unknown as Anthropic.Message;
    if (msg.stop_reason === 'refusal') throw new Error('refusal');
    text = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
  } catch (e) {
    if (e instanceof Anthropic.BadRequestError) {
      const r = await client.messages.create(params as never);
      const msg = r as unknown as Anthropic.Message;
      if (msg.stop_reason === 'refusal') throw new Error('refusal');
      text = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    } else {
      throw e;
    }
  }

  const json = JSON.parse(text);
  const schema = task === 'pitch' ? PitchSchema : task === 'draft' ? DraftSchema : MirrorSchema;
  return schema.parse(json);
}
