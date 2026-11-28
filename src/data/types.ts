export type Role = 'participant' | 'ambassador' | 'angel' | 'admin';
export type Lang = 'ru' | 'kz' | 'en' | 'uz';
export type City = 'Алматы' | 'Астана' | 'Шымкент' | 'Уральск' | 'Талдыкорган';
export type Sphere = 'education' | 'medicine' | 'services' | 'retail' | 'food' | 'design';
export type SkillRole = 'idea' | 'dev' | 'design' | 'sales';
export type Gender = 'f' | 'm' | 'x';
export type PassportKey = 'problem' | 'audience' | 'solution' | 'value' | 'model' | 'team';
export type CupStatus = 'none' | 'auto' | 'stayed' | 'optedOut';

export type Passport = Record<PassportKey, string>;

export interface Project {
  id: string;
  title: string;
  tagline: string;
  owner: string;
  city: City;
  sphere: Sphere;
  passport: Passport;
  aiScore: number | null;
  squadId?: string;
  finalist?: boolean;
}

export interface SquadMember {
  name: string;
  initials: string;
  color: string;
  checkins: number;
  isMe?: boolean;
}

export interface Squad {
  id: string;
  name: string;
  city: City;
  members: SquadMember[];
  weekDone: number;
  weekTotal: number;
  projectId: string;
}

export interface Angel {
  id: string;
  name: string;
  initials: string;
  title: string;
  focus: string[];
  city: City;
  bio: string;
  slots: string[];
}

export interface Workshop {
  id: string;
  ambassadorId: string;
  university: string;
  faculty: string;
  date: string;
  code: string;
  registrations: number;
  projects: number;
  live?: boolean;
}

export interface Ambassador {
  id: string;
  name: string;
  initials: string;
  university: string;
  city: City;
}

export interface Candidate {
  id: string;
  name: string;
  initials: string;
  role: SkillRole;
  sphere: Sphere;
  city: City;
  hoursPerWeek: number;
  skills: string[];
  about: string;
}

export interface Cup {
  id: string;
  city: City;
  title: string;
  deadline: string; // ISO
  demoDay: string;
}

export interface Opportunity {
  id: string;
  title: string;
  kind: 'Грант' | 'Конкурс' | 'Акселератор' | 'Хакатон';
  deadline: string;
  amount?: string;
}

export interface PitchQuestion {
  id: string;
  type: 'promotion' | 'prevention';
  text: string;
  demoAnswer: string;
  /** Шаблон «закрой риск → переведи на рост» для этого вопроса (fallback без LLM). */
  rewrite: string;
}

export interface PitchTurn {
  questionId: string;
  answer: string;
  result: PitchResult | null;
  usedRewrite?: boolean;
}

export interface PitchResult {
  question_type: 'promotion' | 'prevention';
  answer_type: 'promotion' | 'prevention';
  feedback: string;
  rewritten_answer: string;
  score: number;
  source: 'llm' | 'rules' | 'cache';
}
