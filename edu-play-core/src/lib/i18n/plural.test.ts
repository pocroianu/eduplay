import { describe, expect, it } from 'vitest';
import { formatCount, pluralize, RO_FORMS } from './plural';

describe('plural helper (ro-RO)', () => {
  it('uses one / few / other per CLDR', () => {
    expect(formatCount(1, RO_FORMS.sticker)).toBe('1 sticker');
    expect(formatCount(0, RO_FORMS.sticker)).toBe('0 stickere');
    expect(formatCount(2, RO_FORMS.sticker)).toBe('2 stickere');
    expect(formatCount(19, RO_FORMS.sticker)).toBe('19 stickere');
    expect(formatCount(20, RO_FORMS.sticker)).toBe('20 de stickere');
    expect(formatCount(101, RO_FORMS.sticker)).toBe('101 stickere');
    expect(formatCount(120, RO_FORMS.sticker)).toBe('120 de stickere');
  });

  it('handles participle forms', () => {
    expect(formatCount(1, RO_FORMS.gameFinished)).toBe('1 joc terminat');
    expect(formatCount(3, RO_FORMS.gamePlayed)).toBe('3 jocuri jucate');
    expect(formatCount(25, RO_FORMS.gamePlayed)).toBe('25 de jocuri jucate');
  });

  it('works for English', () => {
    const forms = { one: 'game', few: 'games', other: 'games' };
    expect(pluralize(1, forms, 'en')).toBe('game');
    expect(pluralize(2, forms, 'en')).toBe('games');
  });
});
