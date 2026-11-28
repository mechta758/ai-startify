/**
 * Контракты слоя данных. Экраны работают только с этими интерфейсами.
 * Реализация `mock` — демо-данные в памяти/хранилище; `http` — заготовка под реальный API AI Startify.
 * Переключение: EXPO_PUBLIC_DATA_SOURCE=mock|http (см. src/services/index.ts и README).
 */
import type { Ambassador, Angel, Candidate, Cup, Opportunity, Passport, PitchResult, Project, Squad, Workshop } from '@/data/types';

export interface ProjectsAPI {
  list(): Promise<Project[]>;
  get(id: string): Promise<Project | null>;
  updatePassport(id: string, passport: Partial<Passport>): Promise<void>;
  /** Балл AI-анализа AI Startify, если доступен (иначе null → правило готовности). */
  aiScore(id: string): Promise<number | null>;
}

export interface UsersAPI {
  squads(): Promise<Squad[]>;
  candidates(): Promise<Candidate[]>;
  angels(): Promise<Angel[]>;
  ambassadors(): Promise<Ambassador[]>;
  workshops(): Promise<Workshop[]>;
}

export interface FunnelRow {
  city: string;
  reg: number;
  proj: number;
  app: number;
  fin: number;
  femaleShare: [number, number, number, number];
}

export interface CupAPI {
  current(city: string): Promise<Cup>;
  /** Авто-заявка (opt-out): true — участвует, false — отказ. */
  setParticipation(projectId: string, participate: boolean): Promise<void>;
  funnelByCity(): Promise<FunnelRow[]>;
  opportunities(): Promise<Opportunity[]>;
  /** Рубрика оценки. Одна и та же для экспертов Cup и peer review. */
  rubric(): Promise<{ key: string; label: string; hint: string }[]>;
}

export interface MentorDraftInput {
  sphere: string;
  role: string;
  pain: string;
  who: string;
  cost: string;
  now: string;
}

export interface MirrorRun {
  riskShare: number;
  readiness: number;
  invest: number;
  decision: string;
}

export interface LLMService {
  /** Pitch Shield: строгий JSON {question_type, answer_type, feedback, rewritten_answer, score}. */
  analyzePitch(input: { questionId?: string; question: string; questionType: 'promotion' | 'prevention'; answer: string; project: string }): Promise<PitchResult>;
  /** AI-ментор: черновик раздела «Проблема». */
  problemDraft(input: MentorDraftInput): Promise<{ text: string; source: 'llm' | 'rules' }>;
  /** Зеркальный тест: один прогон проекта от имени основателя/основательницы. */
  mirrorRun(input: { project: string; founder: string | null }): Promise<MirrorRun & { source: 'llm' | 'rules' }>;
  health(): Promise<{ live: boolean; model?: string }>;
}
