import { createTheme, rem, type MantineColorsTuple } from '@mantine/core';
import classes from './mantine-theme.module.css';

const eduPlayBlue: MantineColorsTuple = [
  // Keep this tuple aligned with the EduPlay learning-blue direction in
  // src/app/globals.css (shade 6 = --color-primary #2563EB). Mantine requires
  // concrete palette values at theme creation time, so CSS variables cannot be
  // used for the color scale here.
  '#F5F9FF',
  '#EFF6FF',
  '#DBEAFE',
  '#BFDBFE',
  '#93C5FD',
  '#3B82F6',
  '#2563EB',
  '#1D4ED8',
  '#1E40AF',
  '#1E3A8A',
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
    blue: eduPlayBlue,
    // Legacy name: many call sites still pass color="purple"; it resolves to the same blue scale.
    purple: eduPlayBlue,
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
