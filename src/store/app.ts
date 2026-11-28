import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { PROJECTS, SQUADS, WORKSHOPS } from '@/data/demo';
import type {
  City, CupStatus, Gender, Lang, Passport, PassportKey, PitchTurn, Project, Role, SkillRole, Sphere, Squad, Workshop,
} from '@/data/types';
import { DEMO_FEEDBACK, DEMO_VERSIONS, type FeedbackItem, type PassportVersion } from './quality';

export const PASSPORT_KEYS: PassportKey[] = ['problem', 'audience', 'solution', 'value', 'model', 'team'];

export interface Me {
  registered: boolean;
  name: string;
  city: City;
  gender: Gender | null;
  sphere: Sphere | null;
  skillRole: SkillRole;
  hoursPerWeek: number;
  invitedBy?: string;
  workshopCode?: string;
}

export interface MentorState {
  step: number; // 0..7
  answers: Record<string, string>;
  startedAt: number | null;
  finishedAt: number | null;
  draft: string;
  draftSource: 'llm' | 'rules' | null;
}

interface State {
  role: Role;
  lang: Lang;
  theme: 'light' | 'dark';
  me: Me;
  projects: Project[];
  squads: Squad[];
  myProjectId: string;
  mentor: MentorState;
  peerReviewGiven: boolean;
  peerReviewReceived: { score: number; comment: string } | null;
  cupStatus: CupStatus;
  pitch: { round: number; turns: PitchTurn[]; finished: boolean };
  match: { introSent: string[]; sprintWith: string | null; sprintTasks: boolean[]; teamConfirmed: boolean };
  workshops: Workshop[];
  bookings: { angelId: string; slot: string }[];
  angelVote: string | null;
  tracker: { ipToo: boolean; firstClient: boolean; secondInterview: boolean };
  demo: { active: boolean; step: number };
  quality: { prototype: boolean; versions: PassportVersion[]; feedback: FeedbackItem[] };
  // actions
  setRole: (r: Role) => void;
  setLang: (l: Lang) => void;
  toggleTheme: () => void;
  register: (m: Partial<Me>) => void;
  checkIn: () => void;
  inviteFriend: (name: string) => void;
  setMentor: (m: Partial<MentorState>) => void;
  setPassportField: (k: PassportKey, v: string) => void;
  fillPassportDemo: () => void;
  givePeerReview: () => void;
  setCupStatus: (s: CupStatus) => void;
  addPitchTurn: (t: PitchTurn) => void;
  updatePitchTurn: (i: number, t: Partial<PitchTurn>) => void;
  nextPitchRound: () => void;
  resetPitch: () => void;
  setMatch: (m: Partial<State['match']>) => void;
  setMe: (m: Partial<Me>) => void;
  addWorkshop: (w: Workshop) => void;
  bumpWorkshop: (id: string, regs: number, projects: number) => void;
  book: (angelId: string, slot: string) => void;
  vote: (projectId: string) => void;
  setTracker: (t: Partial<State['tracker']>) => void;
  setDemo: (d: Partial<State['demo']>) => void;
  resetAll: () => void;
  setPrototype: (v: boolean) => void;
  saveVersion: (v: Omit<PassportVersion, 'v' | 'date'>) => void;
  confirmFeedback: (id: string, by: string) => void;
  addFeedback: (f: FeedbackItem) => void;
  seedQualityDemo: () => void;
}

const initial = () => ({
  role: 'participant' as Role,
  lang: 'ru' as Lang,
  theme: 'light' as const,
  me: { registered: false, name: 'Айгерим', city: 'Алматы' as City, gender: null, sphere: null, skillRole: 'idea' as SkillRole, hoursPerWeek: 6 },
  projects: PROJECTS.map((p) => ({ ...p, passport: { ...p.passport } })),
  squads: SQUADS.map((s) => ({ ...s, members: s.members.map((m) => ({ ...m })) })),
  myProjectId: 'p1',
  mentor: { step: 0, answers: {}, startedAt: null, finishedAt: null, draft: '', draftSource: null },
  peerReviewGiven: false,
  peerReviewReceived: null,
  cupStatus: 'none' as CupStatus,
  pitch: { round: 0, turns: [], finished: false },
  match: { introSent: [], sprintWith: null, sprintTasks: [false, false, false, false, false, false, false], teamConfirmed: false },
  workshops: WORKSHOPS.map((w) => ({ ...w })),
  bookings: [],
  angelVote: null,
  tracker: { ipToo: false, firstClient: false, secondInterview: false },
  demo: { active: false, step: 0 },
  quality: { prototype: false, versions: [] as PassportVersion[], feedback: [] as FeedbackItem[] },
});

const mapMyProject = (s: State, fn: (p: Project) => Project) => s.projects.map((p) => (p.id === s.myProjectId ? fn(p) : p));

export const useApp = create<State>()(
  persist(
    (set) => ({
      ...initial(),
      setRole: (role) => set({ role }),
      setLang: (lang) => set({ lang }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      register: (m) => set((s) => ({ me: { ...s.me, ...m, registered: true } })),
      setMe: (m) => set((s) => ({ me: { ...s.me, ...m } })),
      checkIn: () =>
        set((s) => ({
          squads: s.squads.map((q) =>
            q.id === 's1'
              ? { ...q, weekDone: Math.min(q.weekTotal, q.weekDone + 1), members: q.members.map((m) => (m.isMe ? { ...m, checkins: m.checkins + 1 } : m)) }
              : q,
          ),
        })),
      inviteFriend: (name) =>
        set((s) => ({
          squads: s.squads.map((q) =>
            q.id === 's1' && q.members.length < 3 && !q.members.some((m) => m.name === name)
              ? { ...q, members: [...q.members, { name, initials: name.slice(0, 2).toUpperCase(), color: '#253B60', checkins: 0 }] }
              : q,
          ),
        })),
      setMentor: (m) => set((s) => ({ mentor: { ...s.mentor, ...m } })),
      setPassportField: (k, v) => set((s) => ({ projects: mapMyProject(s, (p) => ({ ...p, passport: { ...p.passport, [k]: v } })) })),
      fillPassportDemo: () =>
        set((s) => ({
          projects: mapMyProject(s, (p) => ({
            ...p,
            passport: {
              problem: p.passport.problem || s.mentor.draft || 'Учителя школ тратят 6–8 часов в неделю на проверку однотипных домашних заданий и не успевают дать ученикам обратную связь.',
              audience: p.passport.audience || 'Учителя начальной и средней школы частных и государственных школ Алматы; покупатель — частная школа.',
              solution: p.passport.solution || 'ИИ-помощник проверяет фото тетрадей, отмечает типовые ошибки и готовит короткий отзыв ученику; учитель только подтверждает.',
              value: p.passport.value || 'Минус 5 часов проверки в неделю на учителя; ученик получает разбор ошибок в тот же день.',
              model: p.passport.model || 'B2B-подписка для школ: 1 500 ₸ за учителя в месяц; пилот бесплатно 1 месяц.',
              team: p.passport.team || 'Айгерим — учитель математики (идея, методика), Дильназ — студентка педфака (продажи), ищем разработчика.',
            } as Passport,
          })),
        })),
      givePeerReview: () => set({ peerReviewGiven: true, peerReviewReceived: { score: 4.2, comment: 'Сильная проблема и понятная аудитория. Добавьте цифры по экономии времени из интервью.' } }),
      setCupStatus: (cupStatus) => set({ cupStatus }),
      addPitchTurn: (t) => set((s) => ({ pitch: { ...s.pitch, turns: [...s.pitch.turns, t] } })),
      updatePitchTurn: (i, t) => set((s) => ({ pitch: { ...s.pitch, turns: s.pitch.turns.map((x, j) => (j === i ? { ...x, ...t } : x)) } })),
      nextPitchRound: () => set((s) => ({ pitch: { ...s.pitch, round: s.pitch.round + 1, finished: s.pitch.round + 1 >= 4 } })),
      resetPitch: () => set({ pitch: { round: 0, turns: [], finished: false } }),
      setMatch: (m) => set((s) => ({ match: { ...s.match, ...m } })),
      addWorkshop: (w) => set((s) => ({ workshops: [w, ...s.workshops] })),
      bumpWorkshop: (id, regs, projects) =>
        set((s) => ({ workshops: s.workshops.map((w) => (w.id === id ? { ...w, registrations: w.registrations + regs, projects: w.projects + projects } : w)) })),
      book: (angelId, slot) => set((s) => ({ bookings: [...s.bookings.filter((b) => b.angelId !== angelId), { angelId, slot }] })),
      vote: (angelVote) => set({ angelVote }),
      setTracker: (t) => set((s) => ({ tracker: { ...s.tracker, ...t } })),
      setDemo: (d) => set((s) => ({ demo: { ...s.demo, ...d } })),
      resetAll: () => set((s) => ({ ...initial(), lang: s.lang, theme: s.theme })),
      setPrototype: (prototype) => set((s) => ({ quality: { ...s.quality, prototype } })),
      saveVersion: (v) =>
        set((s) => ({ quality: { ...s.quality, versions: [...s.quality.versions, { ...v, v: s.quality.versions.length + 1, date: new Date().toISOString().slice(0, 10) }] } })),
      confirmFeedback: (id, by) =>
        set((s) => ({ quality: { ...s.quality, feedback: s.quality.feedback.map((f) => (f.id === id ? { ...f, status: 'recommended', confirmedBy: by } : f)) } })),
      addFeedback: (f) => set((s) => ({ quality: { ...s.quality, feedback: [f, ...s.quality.feedback.filter((x) => x.id !== f.id)] } })),
      seedQualityDemo: () =>
        set((s) => ({
          peerReviewGiven: true,
          peerReviewReceived: s.peerReviewReceived ?? { score: 4.2, comment: 'Сильная проблема и понятная аудитория. Добавьте цифры по экономии времени из интервью.' },
          match: { ...s.match, introSent: ['c1'], sprintWith: 'c1', sprintTasks: [true, true, true, true, true, true, true], teamConfirmed: true },
          quality: { prototype: true, versions: DEMO_VERSIONS, feedback: DEMO_FEEDBACK },
          projects: mapMyProject(s, (p) => ({
            ...p,
            passport: {
              problem: 'Учителя начальной и средней школы тратят 6–8 часов в неделю на проверку однотипных домашних заданий (5 из 5 опрошенных учителей), и ученики получают обратную связь только через неделю.',
              audience: 'Учителя 1–9 классов частных школ Алматы: у каждого 4–6 классов по 25 учеников; покупатель — школа (решение принимает завуч). В Алматы около 300 частных школ.',
              solution: 'Прототип: учитель фотографирует тетрадь, ИИ отмечает типовые ошибки и готовит короткий отзыв ученику на русском или казахском; учитель только подтверждает.',
              value: 'Минус 5 часов проверки в неделю на учителя; ученик получает разбор в тот же день.',
              model: 'Подписка для школы: 1 500 ₸ за учителя в месяц; пилот бесплатно 1 месяц.',
              team: 'Айгерим — учитель математики (идея, методика), Арсен — разработчик (React Native, LLM API), Дильназ — продажи в школы.',
            },
          })),
        })),
    }),
    { name: 'birge-state-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** Готовность паспорта.
 *  Если AI-анализ выдаёт балл — используем его; иначе правило:
 *  6 разделов × 12,5% = 75% + peer review 25% = 100%. Авто-заявка при 100% (все разделы + peer review). */
export function readinessOf(p: Project, peerReviewDone: boolean) {
  const filled = PASSPORT_KEYS.filter((k) => p.passport[k].trim().length >= 12).length;
  const rule = Math.round(filled * 12.5 + (peerReviewDone ? 25 : 0));
  return { value: p.aiScore ?? rule, source: p.aiScore != null ? ('ai' as const) : ('rule' as const), filled, ready: filled === 6 && peerReviewDone };
}

export const useMyProject = () => useApp((s) => s.projects.find((p) => p.id === s.myProjectId)!);
export const useMySquad = () => useApp((s) => s.squads.find((q) => q.id === 's1')!);
