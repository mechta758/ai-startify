import { useApp } from '@/store/app';
import type { Lang } from '@/data/types';

/** Интерфейс (навигация, кнопки, заголовки) — RU, KZ (бета). Длинные тексты демо — на русском. */
const dict = {
  home: { ru: 'Главная', kz: 'Басты бет', en: 'Home', uz: 'Bosh sahifa' },
  mentor: { ru: 'AI-ментор', kz: 'AI-ментор', en: 'AI mentor', uz: 'AI-mentor' },
  passport: { ru: 'Startup Passport', kz: 'Startup Passport', en: 'Startup Passport', uz: 'Startup Passport' },
  passportShort: { ru: 'Паспорт', kz: 'Паспорт', en: 'Passport', uz: 'Pasport' },
  quality: { ru: 'Quality Coach', kz: 'Quality Coach', en: 'Quality Coach', uz: 'Quality Coach' },
  research: { ru: 'Исследование n=22', kz: 'Зерттеу n=22', en: 'Research n=22', uz: 'Tadqiqot n=22' },
  squad: { ru: 'Сквад', kz: 'Сквад', en: 'Squad', uz: 'Skvad' },
  match: { ru: 'Co-founder Match', kz: 'Co-founder Match', en: 'Co-founder Match', uz: 'Co-founder Match' },
  pitch: { ru: 'Pitch Shield', kz: 'Pitch Shield', en: 'Pitch Shield', uz: 'Pitch Shield' },
  cup: { ru: 'National Founder Cup', kz: 'National Founder Cup', en: 'National Founder Cup', uz: 'National Founder Cup' },
  angels: { ru: 'Круг бизнес-ангелиц', kz: 'Бизнес-періштелер шеңбері', en: 'Angel Circle', uz: 'Biznes-farishtalar doirasi' },
  marketplace: { ru: 'Marketplace', kz: 'Marketplace', en: 'Marketplace', uz: 'Marketplace' },
  review: { ru: 'Peer review', kz: 'Peer review', en: 'Peer review', uz: 'Peer review' },
  workshops: { ru: 'Воркшопы', kz: 'Воркшоптар', en: 'Workshops', uz: 'Vorkshoplar' },
  dashboard: { ru: 'Дашборд воронки', kz: 'Воронка дашборды', en: 'Funnel dashboard', uz: 'Voronka dashbordi' },
  mirror: { ru: 'Зеркальный тест ИИ', kz: 'ЖИ айна тесті', en: 'AI mirror test', uz: 'AI oyna testi' },
  more: { ru: 'Ещё', kz: 'Тағы', en: 'More', uz: 'Yana' },
  ecosystem: { ru: 'Экосистема', kz: 'Экожүйе', en: 'Ecosystem', uz: 'Ekotizim' },
  demoData: { ru: 'демо-данные', kz: 'демо-деректер', en: 'demo data', uz: 'demo maʼlumotlar' },
  demoMode: { ru: 'Демо-режим', kz: 'Демо-режим', en: 'Demo mode', uz: 'Demo rejim' },
  role: { ru: 'Роль', kz: 'Рөл', en: 'Role', uz: 'Rol' },
  r_participant: { ru: 'Участница', kz: 'Қатысушы', en: 'Founder', uz: 'Ishtirokchi' },
  r_ambassador: { ru: 'Амбассадорка', kz: 'Амбассадор', en: 'Ambassador', uz: 'Ambassador' },
  r_angel: { ru: 'Бизнес-ангелица', kz: 'Бизнес-періште', en: 'Business angel', uz: 'Biznes-farishta' },
  r_admin: { ru: 'Админ AI Startify', kz: 'AI Startify әкімшісі', en: 'AI Startify admin', uz: 'AI Startify admini' },
  hello: { ru: 'Сәлем', kz: 'Сәлем', en: 'Hi', uz: 'Salom' },
  slogan: { ru: 'Не жди диплома, чтобы начать создавать.', kz: 'Бастау үшін дипломды күтпе.', en: 'Don’t wait for a diploma to start building.', uz: 'Boshlash uchun diplomni kutma.' },
  skillNotGender: { ru: 'Предпринимательство — навык, а не пол. ИИ — легальный рабочий инструмент.', kz: 'Кәсіпкерлік — жыныс емес, дағды. ЖИ — заңды жұмыс құралы.', en: 'Entrepreneurship is a skill, not a gender. AI is a legitimate work tool.', uz: 'Tadbirkorlik — jins emas, koʻnikma. AI — qonuniy ish vositasi.' },
  continue: { ru: 'Продолжить', kz: 'Жалғастыру', en: 'Continue', uz: 'Davom etish' },
  next: { ru: 'Далее', kz: 'Әрі қарай', en: 'Next', uz: 'Keyingi' },
  back: { ru: 'Назад', kz: 'Артқа', en: 'Back', uz: 'Orqaga' },
  reset: { ru: 'Сбросить данные', kz: 'Деректерді тазарту', en: 'Reset data', uz: 'Maʼlumotlarni tiklash' },
  checkin: { ru: 'Чек-ин', kz: 'Чек-ин', en: 'Check in', uz: 'Chek-in' },
  inviteFriend: { ru: 'Позвать подругу', kz: 'Құрбыңды шақыр', en: 'Invite a friend', uz: 'Dugonangni taklif qil' },
  stay: { ru: 'Остаюсь', kz: 'Қаламын', en: 'I’m in', uz: 'Qolaman' },
  optOut: { ru: 'Отказаться', kz: 'Бас тарту', en: 'Opt out', uz: 'Rad etish' },
  readiness: { ru: 'готовность', kz: 'дайындық', en: 'readiness', uz: 'tayyorlik' },
  learn: { ru: 'УЧИСЬ', kz: 'ОҚЫ', en: 'LEARN', uz: 'OʻRGAN' },
  create: { ru: 'СОЗДАВАЙ', kz: 'ЖАСА', en: 'BUILD', uz: 'YARAT' },
  train: { ru: 'ТРЕНИРУЙСЯ', kz: 'ЖАТТЫҚ', en: 'TRAIN', uz: 'MASHQ QIL' },
  perform: { ru: 'ВЫСТУПАЙ', kz: 'СӨЙЛЕ', en: 'PITCH', uz: 'CHIQISH QIL' },
  find: { ru: 'НАХОДИ', kz: 'ТАП', en: 'FIND', uz: 'TOP' },
  lead: { ru: 'ВЕДИ', kz: 'БАСТА', en: 'LEAD', uz: 'BOSHQAR' },
  register: { ru: 'Зарегистрироваться', kz: 'Тіркелу', en: 'Sign up', uz: 'Roʻyxatdan oʻtish' },
} satisfies Record<string, Record<Lang, string>>;

export type TKey = keyof typeof dict;

export function useT() {
  const lang = useApp((s) => s.lang);
  return (k: TKey) => dict[k][lang] ?? dict[k].ru;
}

export const LANGS: { key: Lang; label: string }[] = [
  { key: 'ru', label: 'RU' },
  { key: 'kz', label: 'KZ β' }, // бета: переведены только меню и кнопки, полный перевод — P2
];
