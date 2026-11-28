/**
 * Заготовка адаптера к реальному API AI Startify.
 * Эндпоинты условные — их нужно сопоставить с фактическим API платформы.
 * Пока эндпоинта нет, адаптер прозрачно делегирует в mock, чтобы демо не падало.
 */
import type { CupAPI, ProjectsAPI, UsersAPI } from '../types';
import { mockCup, mockProjects, mockUsers } from '../mock';

const BASE = process.env.EXPO_PUBLIC_STARTIFY_API ?? '';

async function get<T>(path: string, fallback: () => Promise<T>): Promise<T> {
  if (!BASE) return fallback();
  try {
    const r = await fetch(`${BASE}${path}`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json()) as T;
  } catch {
    return fallback();
  }
}

export const httpProjects: ProjectsAPI = {
  list: () => get('/projects', mockProjects.list),
  get: (id) => get(`/projects/${id}`, () => mockProjects.get(id)),
  updatePassport: (id, p) => mockProjects.updatePassport(id, p), // PATCH /projects/:id/passport
  aiScore: (id) => get(`/projects/${id}/ai-analysis/score`, () => mockProjects.aiScore(id)),
};

export const httpUsers: UsersAPI = {
  squads: () => get('/birge/squads', mockUsers.squads),
  candidates: () => get('/birge/match/candidates', mockUsers.candidates),
  angels: () => get('/league/angels', mockUsers.angels),
  ambassadors: () => get('/ambassadors', mockUsers.ambassadors),
  workshops: () => get('/ambassadors/workshops', mockUsers.workshops),
};

export const httpCup: CupAPI = {
  current: (city) => get(`/league/cup?city=${encodeURIComponent(city)}`, () => mockCup.current(city)),
  setParticipation: (id, v) => mockCup.setParticipation(id, v), // POST /league/cup/applications
  funnelByCity: () => get('/analytics/funnel?groupBy=city,gender', mockCup.funnelByCity),
  opportunities: () => get('/hubble/opportunities', mockCup.opportunities),
  rubric: () => get('/league/cup/rubric', mockCup.rubric),
};
