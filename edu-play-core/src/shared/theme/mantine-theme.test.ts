import { rem } from '@mantine/core';
import { describe, expect, it } from 'vitest';
import { eduPlayMantineTheme } from './mantine-theme';

describe('eduPlayMantineTheme', () => {
  it('keeps selectors in CSS classes rather than unsupported inline styles', () => {
    for (const name of ['Button', 'ActionIcon', 'Input']) {
      const component = eduPlayMantineTheme.components?.[name];
      expect(component?.classNames).toBeTruthy();
      const styles = component?.styles as Record<string, Record<string, unknown>> | undefined;
      for (const part of Object.values(styles ?? {})) {
        expect(Object.keys(part).some((key) => key.startsWith('&'))).toBe(false);
      }
    }
  });

  it('uses the configured EduPlay emerald green as the primary Mantine shade', () => {
    const blue = eduPlayMantineTheme.colors?.blue;

    expect(eduPlayMantineTheme.primaryColor).toBe('blue');
    expect(eduPlayMantineTheme.primaryShade).toBe(6);
    expect(blue?.[6]).toBe('#00B578');
    // Legacy color="purple" call sites resolve to the same scale.
    expect(eduPlayMantineTheme.colors?.purple).toEqual(blue);
  });

  it('keeps Mantine core controls at the 44px standard target floor', () => {
    const buttonStyles = eduPlayMantineTheme.components?.Button?.styles as
      | { root?: Record<string, unknown> }
      | undefined;
    const actionIconStyles = eduPlayMantineTheme.components?.ActionIcon?.styles as
      | { root?: Record<string, unknown> }
      | undefined;

    expect(buttonStyles?.root).toMatchObject({ minHeight: rem(44) });
    expect(actionIconStyles?.root).toMatchObject({
      minHeight: rem(44),
      minWidth: rem(44),
    });
  });
});
