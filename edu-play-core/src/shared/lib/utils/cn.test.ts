import { describe, it, expect } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('joins string args with spaces', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c');
  });

  it('drops falsy values', () => {
    expect(cn('a', false, null, undefined, '', 'b')).toBe('a b');
  });

  it('flattens nested arrays', () => {
    expect(cn('a', ['b', ['c', 'd']], 'e')).toBe('a b c d e');
  });

  it('collapses surrounding whitespace per token', () => {
    expect(cn('  a  ', 'b ')).toBe('a b');
  });
});

describe('cn (tailwind-merge)', () => {
  it('lets the last conflicting utility win', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('keeps EduPlay custom font sizes next to colour utilities', () => {
    expect(cn('text-body', 'text-primary')).toBe('text-body text-primary');
    expect(cn('text-title', 'text-on-surface-muted')).toBe('text-title text-on-surface-muted');
  });

  it('merges EduPlay shadow and radius tokens with Tailwind ones', () => {
    expect(cn('shadow-soft', 'shadow-clay')).toBe('shadow-clay');
    expect(cn('rounded-lg', 'rounded-clay')).toBe('rounded-clay');
    expect(cn('shadow-soft', 'rounded-clay')).toBe('shadow-soft rounded-clay');
  });

  it('keeps custom utilities that are not part of a Tailwind group', () => {
    expect(cn('clay clay-press', 'focus-ring')).toBe('clay clay-press focus-ring');
  });
});
