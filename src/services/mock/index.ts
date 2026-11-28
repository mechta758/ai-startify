import { AMBASSADORS, ANGELS, CANDIDATES, CITY_FUNNEL, CUP, OPPORTUNITIES } from '@/data/demo';
import { useApp } from '@/store/app';
import type { CupAPI, ProjectsAPI, UsersAPI } from '../types';

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const st = () => useApp.getState();

export const mockProjects: ProjectsAPI = {
  async list() { await wait(); return st().projects; },
  async get(id) { await wait(120); return st().projects.find((p) => p.id === id) ?? null; },
  async updatePassport(id, passport) {
    Object.entries(passport).forEach(([k, v]) => { if (id === st().myProjectId && v != null) st().setPassportField(k as never, v); });
  },
  async aiScore(id) { return st().projects.find((p) => p.id === id)?.aiScore ?? null; },
};

export const mockUsers: UsersAPI = {
  async squads() { await wait(); return st().squads; },
  async candidates() { await wait(400); return CANDIDATES; },
  async angels() { await wait(); return ANGELS; },
  async ambassadors() { await wait(); return AMBASSADORS; },
  async workshops() { await wait(); return st().workshops; },
};

export const mockCup: CupAPI = {
  async current() { await wait(120); return CUP; },
  async setParticipation(_id, participate) { st().setCupStatus(participate ? 'stayed' : 'optedOut'); },
  async funnelByCity() { await wait(350); return CITY_FUNNEL; },
  async opportunities() { await wait(); return OPPORTUNITIES; },
  async rubric() {
    return [
      { key: 'problem', label: 'Проблема', hint: 'Реальна ли боль и подтверждена ли она' },
      { key: 'solution', label: 'Решение', hint: 'Решает ли продукт проблему' },
      { key: 'market', label: 'Рынок и аудитория', hint: 'Кто платит и сколько их' },
      { key: 'model', label: 'Бизнес-модель', hint: 'Как проект зарабатывает' },
      { key: 'team', label: 'Команда', hint: 'Может ли команда это сделать' },
    ];
  },
};
