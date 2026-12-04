import { createTheme, rem, type MantineColorsTuple } from '@mantine/core';
import classes from './mantine-theme.module.css';

const eduPlayPurple: MantineColorsTuple = [
  // Brand spine. The `purple` key is a legacy Mantine colour name kept because
  // components pass `color="purple"`; the ramp itself is the EduPlay pine scale
  // from src/app/globals.css. Mantine requires concrete palette values at theme
  // creation time, so CSS variables cannot be used for the color scale here.
  '#EFF7F2',
  '#D7ECE3',
  '#B6DCCA',
  '#8CC7AE',
  '#5CAB8D',
  '#2E8A6C',
  '#0F5B4A',
  '#0B4839',
  '#073229',
  '#04201A',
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
    fontWeight: '800',
  },
  primaryColor: 'purple',
  primaryShade: 6,
  respectReducedMotion: true,
  colors: {
    purple: eduPlayPurple,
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
          borderColor: 'var(--color-outline-variant)',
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
