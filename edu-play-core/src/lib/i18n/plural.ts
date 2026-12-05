import { DEFAULT_LOCALE, formatNumber } from './formatters';

export interface PluralForms {
  one: string;
  few: string;
  other: string;
}

/**
 * Picks the CLDR plural form for `count` ("one" | "few" | "other" in Romanian).
 * Romanian: 1 -> one; 0 and 2-19 (mod 100) -> few; 20+ -> other (needs "de").
 */
export function pluralize(count: number, forms: PluralForms, locale: string = DEFAULT_LOCALE): string {
  const category = new Intl.PluralRules(locale).select(Math.abs(count));
  if (category === 'one') return forms.one;
  if (category === 'few') return forms.few;
  return forms.other;
}

/** "1 joc", "5 jocuri", "20 de jocuri" */
export function formatCount(count: number, forms: PluralForms, locale: string = DEFAULT_LOCALE): string {
  return `${formatNumber(count, locale)} ${pluralize(count, forms, locale)}`;
}

/** Common Romanian count nouns used across the UI. */
export const RO_FORMS = {
  game: { one: 'joc', few: 'jocuri', other: 'de jocuri' },
  gamePlayed: { one: 'joc jucat', few: 'jocuri jucate', other: 'de jocuri jucate' },
  gameFinished: { one: 'joc terminat', few: 'jocuri terminate', other: 'de jocuri terminate' },
  sticker: { one: 'sticker', few: 'stickere', other: 'de stickere' },
  student: { one: 'elev', few: 'elevi', other: 'de elevi' },
  class: { one: 'clasă', few: 'clase', other: 'de clase' },
  day: { one: 'zi', few: 'zile', other: 'de zile' },
  attempt: { one: 'încercare', few: 'încercări', other: 'de încercări' },
  answerToReview: { one: 'răspuns de verificat', few: 'răspunsuri de verificat', other: 'de răspunsuri de verificat' },
} as const satisfies Record<string, PluralForms>;
