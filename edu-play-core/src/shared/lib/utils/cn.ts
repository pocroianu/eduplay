import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * `tailwind-merge` configured with EduPlay's custom theme tokens (see
 * `src/app/globals.css`). Without this, twMerge reads `text-body` / `text-title`
 * as text colours and `shadow-soft` / `rounded-clay` as unknown, and silently drops
 * the wrong class when they sit next to a real colour, shadow or radius.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['body', 'body-sm', 'title'] }],
      'font-family': [{ font: ['display', 'headline', 'body', 'label'] }],
      shadow: [
        { shadow: ['soft-sm', 'soft', 'soft-md', 'soft-lg', 'popover', 'modal', 'inner-soft', 'clay', 'clay-pressed'] },
      ],
      rounded: [{ rounded: ['pill', 'clay', 'kid-button'] }],
    },
  },
});

/**
 * Join className values conditionally (clsx) and resolve conflicting Tailwind
 * utilities, last one wins (tailwind-merge). shadcn-compatible `cn`.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
