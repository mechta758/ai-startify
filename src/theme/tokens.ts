/**
 * BIRGE × AI Startify — design tokens
 * Источники: слайды AI Startify Incubator (кейс-чемпионат 28.11.2026, pptx кейса),
 * публичный сайт aistartify.com (шрифт Manrope, тёмные поверхности).
 * Подробности — docs/design-research.md
 */

export const palette = {
  // Фирменный crimson (pptx кейса: #A7193F)
  crimson50: '#FBEAEE',
  crimson100: '#F5CCD6',
  crimson300: '#D9667F',
  crimson400: '#E0466B', // primary на тёмном фоне (контраст 4.7:1 к #111216)
  crimson500: '#A7193F', // primary на светлом фоне (контраст 7.4:1 к белому)
  crimson600: '#8E1535',
  crimson700: '#74112B',
  crimson900: '#3D0816',
  // Золотой акцент (pptx: #D79A31) — цифры, номера шагов, награды
  gold300: '#ECC98A',
  gold500: '#D79A31', // только крупные цифры/декор на тёмном (2.4:1 на белом — не для текста)
  gold700: '#8F6418', // золотой текст на светлом (4.9:1)
  // Нейтральные (pptx: #141519, #62646C, #EDEEF1)
  ink950: '#0B0C0F',
  ink900: '#141519',
  ink850: '#1B1C22',
  ink800: '#22232B',
  ink700: '#2E2F38',
  ink500: '#62646C',
  ink400: '#8A8C94',
  ink300: '#B9BBC2',
  ink200: '#DADBE0',
  ink100: '#EDEEF1',
  ink50: '#F6F6F8',
  white: '#FFFFFF',
  // Цвета продуктов экосистемы (для бейджей-источников)
  navy500: '#253B60', // Founders League
  telegram: '#229ED9', // xVenture (Telegram)
  hubble: '#2E7D4F', // Hubble
  // Статусы
  success: '#1F8A5B',
  warning: '#B86E0B',
  danger: '#C62F3B',
  info: '#2F6FB2',
} as const;

export type ColorScheme = {
  bg: string;
  bgElevated: string;
  surface: string; // карточки
  surfaceAlt: string; // вложенные блоки
  border: string;
  text: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  onPrimary: string;
  accent: string; // золото для текста
  accentDecor: string; // золото для крупных цифр/иконок
  hero: string; // тёмный геро-блок
  heroGlow: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  promotion: string; // Pitch Shield: ответ про рост
  prevention: string; // Pitch Shield: ответ про риски
  female: string; // дашборд: девушки
  male: string; // дашборд: юноши
  unknown: string; // дашборд: пол не указан
  demoBadge: string;
  telegram: string;
  hubble: string;
  league: string;
};

export const light: ColorScheme = {
  bg: palette.ink50,
  bgElevated: palette.white,
  surface: palette.white,
  surfaceAlt: palette.ink100,
  border: palette.ink200,
  text: palette.ink900,
  textMuted: palette.ink500,
  textInverse: palette.white,
  primary: palette.crimson500,
  primaryPressed: palette.crimson600,
  primarySoft: palette.crimson50,
  onPrimary: palette.white,
  accent: palette.gold700,
  accentDecor: palette.gold500,
  hero: palette.ink900,
  heroGlow: 'rgba(167,25,63,0.55)',
  success: palette.success,
  warning: palette.warning,
  danger: palette.danger,
  info: palette.info,
  promotion: palette.success,
  prevention: palette.warning,
  female: palette.crimson500,
  male: palette.ink500,
  unknown: palette.ink300,
  demoBadge: palette.gold700,
  telegram: palette.telegram,
  hubble: palette.hubble,
  league: palette.navy500,
};

export const dark: ColorScheme = {
  bg: '#111216', // aistartify.com
  bgElevated: palette.ink850,
  surface: palette.ink850,
  surfaceAlt: palette.ink800,
  border: palette.ink700,
  text: '#F3F3F5',
  textMuted: '#A3A5AE',
  textInverse: palette.ink900,
  primary: palette.crimson400,
  primaryPressed: palette.crimson300,
  primarySoft: 'rgba(224,70,107,0.14)',
  onPrimary: palette.white,
  accent: '#E5AE4E',
  accentDecor: palette.gold500,
  hero: palette.ink950,
  heroGlow: 'rgba(224,70,107,0.45)',
  success: '#3DBE84',
  warning: '#E5A53A',
  danger: '#F0606B',
  info: '#6AA6E8',
  promotion: '#3DBE84',
  prevention: '#E5A53A',
  female: palette.crimson400,
  male: '#A3A5AE',
  unknown: palette.ink700,
  demoBadge: '#E5AE4E',
  telegram: palette.telegram,
  hubble: '#4CB07A',
  league: '#6C8CC4',
};

/** Шрифты: @expo-google-fonts/pt-sans-narrow + @expo-google-fonts/manrope.
 *  Оба покрывают кириллицу с казахскими буквами (ә ғ қ ң ө ұ ү һ і) и латиницу узбекского (oʻ gʻ). */
export const fonts = {
  display: 'PTSansNarrow_700Bold', // заголовки, крупные цифры (как на слайдах Incubator)
  displayRegular: 'PTSansNarrow_400Regular',
  body: 'Manrope_400Regular', // основной текст (как на aistartify.com)
  bodyMedium: 'Manrope_500Medium',
  bodySemibold: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
} as const;

export const type = {
  display: { fontFamily: fonts.display, fontSize: 44, lineHeight: 46 },
  h1: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36 },
  h2: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28 },
  h3: { fontFamily: fonts.bodyBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.bodySemibold, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16 },
  // «02 · РЕШЕНИЕ» — надзаголовок секции, как на слайдах
  overline: { fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.4, textTransform: 'uppercase' as const },
  stat: { fontFamily: fonts.display, fontSize: 40, lineHeight: 42 },
  button: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20 },
} as const;

export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export const shadow = {
  card: { shadowColor: '#141519', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  raised: { shadowColor: '#141519', shadowOpacity: 0.12, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
} as const;

export const layout = {
  phoneMax: 767,
  tabletMax: 1279, // ≥1280 — десктоп: боковая навигация, две колонки
  contentMax: 1200,
  sidebarWidth: 264,
  minTouch: 44,
} as const;
