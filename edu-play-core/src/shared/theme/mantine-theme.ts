import { createTheme, rem, type MantineColorsTuple } from '@mantine/core';
import classes from './mantine-theme.module.css';

const eduPlayEmerald: MantineColorsTuple = [
  // Aligned with the Juice EduPlay emerald direction in src/app/globals.css
  // (shade 6 = --color-primary #00B578). Mantine requires concrete palette
  // values at theme creation time.
  '#F2FBF7',
  '#E6F7F0',
  '#C2EDE0',
  '#8CE0C5',
  '#4DD0A6',
  '#19C38C',
  '#00B578',
  '#009B65',
  '#007A4F',
  '#005B3B',
];

export const eduPlayMantineTheme = createTheme({
  autoContrast: true,
  cursorType: 'pointer',
  defaultRadius: 'md',
  focusRing: 'auto',
  fontFamily: 'var(--font-body)',
  fontFamilyMonospace: 'var(--font-mono)',
  headings: {
    fontFamily: 'var(--font-display)',
    fontWeight: '700',
  },
  primaryColor: 'blue',
  primaryShade: 6,
  respectReducedMotion: true,
  colors: {
    blue: eduPlayEmerald,
    // Legacy name: many call sites still pass color="purple"; it resolves to the same emerald scale.
    purple: eduPlayEmerald,
  },
  radius: {
    xs: 'var(--radius-sm)',
    sm: 'var(--radius-sm)',
    md: 'var(--radius-lg)',
    lg: 'var(--radius-xl)',
    xl: 'var(--radius-2xl)',
  },
  shadows: {
    xs: 'var(--shadow-soft-sm)',
    sm: 'var(--shadow-soft-sm)',
    md: 'var(--shadow-soft)',
    lg: 'var(--shadow-soft-md)',
    xl: 'var(--shadow-soft-lg)',
  },
  components: {
    CloseButton: {
      styles: { root: { minHeight: rem(44), minWidth: rem(44) } },
    },
    Button: {
      classNames: { root: classes.button },
      defaultProps: {
        radius: 'md',
      },
      styles: {
        root: {
          fontWeight: 600,
          minHeight: rem(44),
        },
      },
    },
    ActionIcon: {
      classNames: { root: classes.actionIcon },
      defaultProps: {
        radius: 'md',
      },
      styles: {
        root: {
          minHeight: rem(44),
          minWidth: rem(44),
        },
      },
    },
    Card: {
      defaultProps: {
        radius: 'md',
        shadow: 'sm',
        withBorder: true,
      },
      styles: {
        root: {
          backgroundColor: 'var(--color-surface-container-lowest)',
          borderColor: 'var(--color-outline)',
        },
      },
    },
    Input: {
      classNames: { input: classes.input },
      defaultProps: {
        radius: 'md',
      },
      vars: () => ({
        wrapper: {
          '--input-bd-focus': 'var(--color-outline-strong)',
        },
      }),
    },
    InputWrapper: {
      styles: {
        label: {
          color: 'var(--color-on-surface)',
          fontWeight: 600,
        },
        error: {
          color: 'var(--color-error)',
        },
      },
    },
    Paper: {
      defaultProps: {
        radius: 'md',
        shadow: 'sm',
      },
    },
  },
});
