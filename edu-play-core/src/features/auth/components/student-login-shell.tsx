'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EduPlayLogo, MantineBoundary, type VulpitaMood } from '@/shared/components/ui/kit';
import { ROUTES } from '@/shared/lib/constants/routes';
import { StudentLoginMascot } from './student-login-mascot';
import { StudentPinPad } from './student-pin-pad';

const SPEECH_BY_MOOD: Record<VulpitaMood, string> = {
  idle: 'Salut! Scrie numele tău și apasă cele 4 cifre secrete.',
  happy: 'Salut! Scrie numele tău și apasă cele 4 cifre secrete.',
  cheer: 'Super! Cod corect — pornim aventura EduPlay!',
  think: 'Hmm, PIN-ul nu se potrivește. Mai încearcă o dată!',
  sad: 'Hmm, PIN-ul nu se potrivește. Mai încearcă o dată!',
  sleep: 'Pauză scurtă! Respirație adâncă și încercăm iar imediat.',
};

/**
 * Reworked Split Storybook student login shell:
 * - Warm `bg-gold-soft` canvas with clean top brand + teacher switch.
 * - Left sunny `bg-gold` Pufi companion panel with live mood speech bubble.
 * - Right pure-white clay PIN card with kid-sized controls.
 * Single mascot per viewport — the shell owns Pufi; `StudentPinPad` emits mood updates.
 */
export function StudentLoginShell() {
  const { t } = useTranslation('auth');
  const [mood, setMood] = useState<VulpitaMood>('happy');

  return (
    <MantineBoundary>
      <div className="min-h-screen overflow-x-hidden bg-gold-soft px-4 py-3.5 text-on-surface md:px-8 lg:py-8">
        <div className="mx-auto flex w-full max-w-[920px] flex-col justify-center gap-3.5 lg:min-h-[calc(100vh-4rem)] lg:gap-6">
          <header className="flex items-center justify-between gap-4 pr-32 lg:pr-28 xl:pr-0">
            <Link
              href={ROUTES.HOME}
              className="focus-ring inline-flex min-h-11 w-fit items-center gap-2 rounded-full"
              aria-label="EduPlay acasă"
            >
              <EduPlayLogo label="EduPlay" size="md" />
            </Link>
            <Link
              href={ROUTES.AUTH.LOGIN}
              className="focus-ring hidden min-h-11 items-center rounded-full bg-surface-container-lowest/90 px-4 text-sm font-bold text-primary-deep shadow-soft-sm transition-colors hover:bg-surface-container-lowest lg:inline-flex"
            >
              {t('login.studentPad.backLink')}
            </Link>
          </header>

          <main className="grid grid-cols-1 items-stretch gap-3.5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-5">
            <section
              aria-label="Pufi, companionul EduPlay"
              className="clay flex flex-row items-center gap-3.5 bg-gold p-3.5 text-left text-on-gold lg:flex-col lg:justify-between lg:gap-5 lg:p-7 lg:text-center"
            >
              <div className="shrink-0 lg:hidden">
                <StudentLoginMascot mood={mood} size={72} />
              </div>

              <div
                aria-live="polite"
                className="flex-1 rounded-2xl bg-surface-container-lowest px-4 py-2.5 text-sm font-bold leading-snug text-on-surface shadow-soft-sm lg:w-full lg:flex-none lg:px-5 lg:py-3.5 lg:text-base"
              >
                {SPEECH_BY_MOOD[mood]}
              </div>

              <div className="hidden lg:block">
                <StudentLoginMascot mood={mood} size={184} />
              </div>

              <div className="hidden w-full rounded-xl bg-surface-container-lowest/80 px-4 py-2.5 lg:block">
                <p className="font-headline text-lg font-bold text-on-surface">
                  Pufi · Companionul EduPlay
                </p>
                <p className="text-sm font-medium text-on-surface-variant">
                  Învățare prin joacă pentru copii de 3–12 ani
                </p>
              </div>
            </section>

            <section className="clay flex flex-col justify-center gap-3 bg-surface-container-lowest px-4 py-4 md:px-7 lg:gap-4 lg:py-7">
              <header className="text-center lg:text-left">
                <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface md:text-3xl">
                  {t('login.studentPad.heading')}
                </h1>
              </header>
              <StudentPinPad onMoodChange={setMood} />
            </section>
          </main>

          <footer className="flex justify-center pt-1 lg:hidden">
            <Link
              href={ROUTES.AUTH.LOGIN}
              className="focus-ring inline-flex min-h-11 items-center rounded-full bg-surface-container-lowest/90 px-5 text-sm font-bold text-primary-deep shadow-soft-sm transition-colors hover:bg-surface-container-lowest"
            >
              {t('login.studentPad.backLink')}
            </Link>
          </footer>
        </div>
      </div>
    </MantineBoundary>
  );
}
