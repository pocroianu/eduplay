'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/shared/lib/constants';
import { cn } from '@/shared/lib/utils/cn';
import { SkipLink } from './SkipLink';
import styles from './JuiceLanding.module.css';

type GradeKey = 'gradinita' | 'pregatitoare' | 'clasele-1-2';

interface GradeProgressSample {
  label: string;
  doneTitle: string;
  doneScore: string;
  activeTitle: string;
  activePercent: number;
  activeScore: string;
}

const GRADE_SAMPLES: Record<GradeKey, GradeProgressSample> = {
  gradinita: {
    label: 'Grădiniță',
    doneTitle: 'Forme și culori',
    doneScore: '10',
    activeTitle: 'Numerele de la 1 la 5',
    activePercent: 70,
    activeScore: '7',
  },
  pregatitoare: {
    label: 'Pregătitoare',
    doneTitle: 'Sunete și silabe',
    doneScore: '10',
    activeTitle: 'Numerele de la 1 la 10',
    activePercent: 60,
    activeScore: '6',
  },
  'clasele-1-2': {
    label: 'Clasele I - II',
    doneTitle: 'Jocul literelor',
    doneScore: '10',
    activeTitle: 'Numerele de la 1 la 10',
    activePercent: 50,
    activeScore: '5',
  },
};

const GRADE_KEYS: GradeKey[] = ['gradinita', 'pregatitoare', 'clasele-1-2'];

const SUBJECT_ITEMS = [
  {
    title: 'Litere și alfabet',
    copy: 'Exersează și învață ordinea literelor alfabetului în mod distractiv și interactiv.',
  },
  {
    title: 'Forme geometrice',
    copy: 'Descoperă și învață în mod interactiv și distractiv forme geometrice.',
  },
  {
    title: 'Numere de la 1 la 10',
    copy: 'Învață și exersează ordinea numerelor de la 1 la 10 într-un mod distractiv și interactiv.',
  },
  {
    title: 'Categorii și relații',
    copy: 'Exersează înțelegerea relațiilor dintre categorii și obiecte.',
  },
  {
    title: 'Matematică',
    copy: 'Oferă o gamă largă de jocuri matematice pentru copii, incluzând adunare, scădere și alte operațiuni de bază.',
  },
  {
    title: 'Analitică și logică',
    copy: 'Oferă o serie de jocuri care încurajează gândirea logică și analitică, ajutând copiii să dezvolte abilități de rezolvare a problemelor și de analiză critică.',
  },
] as const;

interface DemoRound {
  subject: string;
  prompt: string;
  options: readonly string[];
  answer: string;
}

const PLAYABLE_DEMO_ROUNDS: readonly DemoRound[] = [
  {
    subject: 'Matematică · Clasa I',
    prompt: '3 + 4 = ?',
    options: ['6', '7', '8'],
    answer: '7',
  },
  {
    subject: 'Litere · Pregătitoare',
    prompt: 'Care literă este vocală în „M _ R”?',
    options: ['K', 'Ă', 'T'],
    answer: 'Ă',
  },
  {
    subject: 'Forme · Grădiniță',
    prompt: 'Câte laturi are un triunghi?',
    options: ['3', '4', '5'],
    answer: '3',
  },
] as const;

function BrandMark() {
  return (
    <>
      <svg width="36" height="24" viewBox="0 0 36 24" fill="none" aria-hidden="true">
        <rect x="0" y="3" width="13" height="20" rx="6.5" fill="var(--color-primary)" />
        <rect x="15" y="0" width="20" height="24" rx="10" fill="var(--color-primary)" />
      </svg>
      <span className={styles.logoWordmark}>eduplay</span>
    </>
  );
}

function ArrowIcon() {
  return (
    <svg
      className={styles.iconArrow}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

/**
 * EduPlay public landing page ported 1:1 from Juice direction `gen_9pF-lZvAXpG1K2WkmHZjmPE_`,
 * with local downloaded illustrations and live Next.js navigation wired in.
 */
export function HomePage() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [classCode, setClassCode] = useState('');
  const [activeGrade, setActiveGrade] = useState<GradeKey>('clasele-1-2');
  const [demoIndex, setDemoIndex] = useState(0);
  const [demoScore, setDemoScore] = useState(0);
  const [demoChoice, setDemoChoice] = useState<string | null>(null);
  const [demoFinished, setDemoFinished] = useState(false);

  const currentDemo = PLAYABLE_DEMO_ROUNDS[demoIndex];

  function handleDemoOption(option: string) {
    if (demoFinished) return;
    setDemoChoice(option);
    if (option === currentDemo.answer) {
      setDemoScore((prev) => prev + 10);
      if (demoIndex === PLAYABLE_DEMO_ROUNDS.length - 1) {
        setDemoFinished(true);
      } else {
        setDemoIndex((prev) => prev + 1);
        setDemoChoice(null);
      }
    }
  }

  function handleDemoReset() {
    setDemoIndex(0);
    setDemoScore(0);
    setDemoChoice(null);
    setDemoFinished(false);
  }

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || typeof IntersectionObserver === 'undefined') {
      revealEls.forEach((el) => el.classList.add(styles.isVisible));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add(styles.isVisible);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );

    revealEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  function handleCodeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = classCode.trim().toUpperCase();
    const href = trimmed
      ? `${ROUTES.AUTH.STUDENT_LOGIN}?classCode=${encodeURIComponent(trimmed)}`
      : ROUTES.AUTH.STUDENT_LOGIN;
    router.push(href);
  }

  const grade = GRADE_SAMPLES[activeGrade];
  const year = new Date().getFullYear();

  return (
    <div ref={rootRef} className={styles.page}>
      <SkipLink />

      <header className={styles.siteHeader}>
        <Link href={ROUTES.HOME} className={cn(styles.logoLink, 'focus-ring')} aria-label="EduPlay acasă">
          <BrandMark />
        </Link>

        <nav className={styles.navLinks} aria-label="Navigare principală">
          <a href="#jocuri" className={cn(styles.navLink, 'focus-ring')}>
            Jocuri
          </a>
          <a href="#rezumat" className={cn(styles.navLink, 'focus-ring')}>
            Rezumat
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </a>
          <a href="#cursuri" className={cn(styles.navLink, 'focus-ring')}>
            Cursuri
          </a>
          <Link href={ROUTES.AUTH.LOGIN} className={cn(styles.navLink, 'focus-ring')}>
            Intră în cont
          </Link>
        </nav>

        <Link href={ROUTES.AUTH.REGISTER} className={cn(styles.btn, styles.btnDark, 'focus-ring')}>
          Creează cont
          <ArrowIcon />
        </Link>
      </header>

      <main id="continut">
        {/* Hero */}
        <section className={cn(styles.hero, styles.container)}>
          <h1 className={styles.heroHeadline}>
            <span className={styles.heroLineWrap}>
              <span className={styles.heroLine}>O platformă de jocuri distractive</span>
            </span>
            <span className={styles.heroLineWrap}>
              <span className={cn(styles.heroLine, styles.heroLine2)}>și educative</span>
            </span>
          </h1>
          <p className={styles.heroLead}>
            Oferă un mediu în care elevii învață și se antrenează într-un mod distractiv și interactiv.
          </p>

          <form className={styles.codeRow} onSubmit={handleCodeSubmit}>
            <input
              type="text"
              className={cn(styles.codeInput, 'focus-ring')}
              value={classCode}
              onChange={(event) => setClassCode(event.target.value)}
              placeholder="Introdu codul clasei"
              aria-label="Introdu codul clasei"
              maxLength={12}
            />
            <button type="submit" className={cn(styles.btn, styles.btnGreen, 'focus-ring')}>
              Joacă-te
              <ArrowIcon />
            </button>
          </form>

          <p className={styles.heroSmallPrint}>
            Nu ai o clasă înregistrată?{' '}
            <Link href={ROUTES.AUTH.REGISTER} className="focus-ring">
              Creează una gratuită
            </Link>
          </p>

          <div className={styles.heroArtWrap}>
            <div className={styles.heroArtReveal}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/juice/landing/hero-blocks.jpg"
                alt="Doi copii jucându-se cu cuburi colorate din lemn cu litere și cifre pe un fundal galben cald"
                className={styles.heroBgImg}
                width={1080}
                height={490}
              />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/juice/landing/character-jump.webp"
              alt=""
              aria-hidden="true"
              className={styles.heroCutout}
              width={140}
              height={200}
            />
          </div>
        </section>

        {/* Games Section */}
        <section id="jocuri" className={cn(styles.gamesSection, styles.container)}>
          <div className={styles.gamesCards}>
            <article className={styles.gameCard} data-reveal>
              <div className={styles.boardWell}>
                <div className={cn(styles.gameBoard, styles.boardYellow)}>
                  <span className={styles.boardLabel}>Jocul literelor</span>
                  <div className={styles.tilesRow}>
                    <span className={cn(styles.tile, styles.tileWhite)}>B</span>
                    <span className={cn(styles.tile, styles.tileWhite)}>C</span>
                    <span className={cn(styles.tile, styles.tileWhite)}>D</span>
                    <span className={cn(styles.tile, styles.tileWhite)}>E</span>
                  </div>
                  <span />
                </div>
              </div>
              <h3 className={styles.gameCardTitle}>Jocul literelor</h3>
              <p className={styles.gameCardCopy}>
                Exersează și înveți ordinea literelor alfabetului în mod distractiv și interactiv.
              </p>
            </article>

            <article className={styles.gameCard} data-reveal>
              <div className={styles.boardWell}>
                <div className={cn(styles.gameBoard, styles.boardBlue)}>
                  <span className={styles.boardLabel}>Numerele de la 1 la 10</span>
                  <div className={styles.tilesRowTight}>
                    {['1', '2', '3', '4', '5', '6', '7', '8', '…'].map((n) => (
                      <span key={n} className={cn(styles.tile, styles.tileWhite, styles.tileNum)}>
                        {n}
                      </span>
                    ))}
                    <span className={cn(styles.tile, styles.tileArrow, styles.tileNum)}>←</span>
                  </div>
                  <span />
                </div>
              </div>
              <h3 className={styles.gameCardTitle}>Numerele de la 1 la 10</h3>
              <p className={styles.gameCardCopy}>
                Învață ordinea numerelor de la 1 la 10 într-un mod distractiv și interactiv.
              </p>
            </article>

            <article className={styles.gameCard} data-reveal>
              <div className={styles.boardWell}>
                <div className={cn(styles.gameBoard, styles.boardPink)}>
                  <span className={styles.boardLabel}>Categorii și relații</span>
                  <div className={styles.tilesGrid2}>
                    {['C', 'D', 'E', 'F'].map((c) => (
                      <span key={c} className={cn(styles.tile, styles.tileBlue)}>
                        {c}
                      </span>
                    ))}
                    {['G', 'H', 'I', 'J'].map((c) => (
                      <span key={c} className={cn(styles.tile, styles.tileYellow)}>
                        {c}
                      </span>
                    ))}
                  </div>
                  <span />
                </div>
              </div>
              <h3 className={styles.gameCardTitle}>Categorii și relații</h3>
              <p className={styles.gameCardCopy}>
                Exersează înțelegerea relațiilor dintre categorii și obiecte.
              </p>
            </article>
          </div>

          <div className={styles.gamesCopyCol}>
            <h2 className={styles.sectionHeading}>
              O platformă de jocuri
              <br />
              educative pentru copii
            </h2>
            <Link
              href={ROUTES.AUTH.STUDENT_LOGIN}
              className={cn(styles.btn, styles.btnDark, styles.sectionCta, 'focus-ring')}
            >
              Vezi toate jocurile
              <ArrowIcon />
            </Link>

            {/* Inline playable 10-second mini-round preview */}
            <div className={styles.playableDemoCard} aria-label="Încearcă un joc chiar acum">
              <div className={styles.playableDemoHeader}>
                <span className={styles.playableDemoTag}>Încearcă live · fără cont</span>
                <span className={styles.playableDemoScore}>
                  Scor: {demoScore}
                </span>
              </div>
              {demoFinished ? (
                <div className={styles.playableDemoDone}>
                  <p className={styles.playableDemoPrompt}>Bravo! 3 din 3 răspunsuri corecte.</p>
                  <button
                    type="button"
                    onClick={handleDemoReset}
                    className={cn(styles.btn, styles.btnGreen, 'focus-ring')}
                  >
                    Joacă din nou
                  </button>
                </div>
              ) : (
                <>
                  <p className={styles.playableDemoSubject}>
                    {currentDemo.subject} · Runda {demoIndex + 1}/{PLAYABLE_DEMO_ROUNDS.length}
                  </p>
                  <p className={styles.playableDemoPrompt}>{currentDemo.prompt}</p>
                  <div className={styles.playableDemoOptions}>
                    {currentDemo.options.map((option) => {
                      const isWrong = demoChoice === option && option !== currentDemo.answer;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleDemoOption(option)}
                          className={cn(
                            styles.playableDemoBtn,
                            isWrong && styles.playableDemoBtnWrong,
                            'focus-ring',
                          )}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  <p className={styles.playableDemoHint} aria-live="polite">
                    {demoChoice && demoChoice !== currentDemo.answer
                      ? 'Mai încearcă o variantă!'
                      : 'Alege răspunsul corect pentru a trece la runda următoare.'}
                  </p>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Classroom Progress Banner */}
        <div id="rezumat" className={styles.bannerOuter}>
          <section className={styles.classroomBanner}>
            <div className={styles.bannerArtCol} data-reveal>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/juice/landing/classroom-scene.webp"
                alt="Scenă de clasă ilustrată cu un copil care lucrează la o tablă albastră cu litere"
                className={styles.bannerArtImg}
                width={600}
                height={460}
              />
            </div>

            <div className={styles.bannerCopyCol}>
              <h2 className={styles.bannerHeading}>Înțelege progresul clasei tale în timp real</h2>
              <p className={styles.bannerLead}>
                Vizualizează ușor progresul clasei tale și identifică ceea ce funcționează cel mai bine pentru elevii
                tăi.
              </p>

              <div className={styles.progressPanel}>
                <div className={styles.progressTabs} role="tablist" aria-label="Nivel clasă">
                  {GRADE_KEYS.map((key) => {
                    const selected = activeGrade === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveGrade(key)}
                        className={cn(
                          styles.progressTab,
                          selected && styles.progressTabActive,
                          'focus-ring',
                        )}
                      >
                        {GRADE_SAMPLES[key].label}
                      </button>
                    );
                  })}
                </div>

                <div className={styles.progressTable}>
                  <div className={cn(styles.progressRow, styles.progressHeader)}>
                    <span>Activitate</span>
                    <span>Progres</span>
                    <span>Rezultate</span>
                  </div>

                  <div className={styles.progressRow}>
                    <span className={styles.progressCell}>{grade.doneTitle}</span>
                    <span className={styles.progressCell}>100%</span>
                    <span className={styles.progressResult}>
                      {grade.doneScore}
                      <svg
                        className={styles.checkSvg}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                  </div>

                  <div className={styles.progressRow}>
                    <span className={styles.progressCell}>{grade.activeTitle}</span>
                    <span className={styles.progressCell}>{grade.activePercent}%</span>
                    <span className={styles.progressCell}>{grade.activeScore}</span>
                    <div className={styles.progressBarWrap}>
                      <div className={styles.progressTrack}>
                        <div className={styles.progressFill} style={{ width: `${grade.activePercent}%` }}>
                          <span>{grade.activePercent}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Curriculum Section */}
        <section id="cursuri" className={cn(styles.curriculumSection, styles.container)}>
          <div className={styles.curriculumCopyCol}>
            <h2 className={styles.sectionHeading}>
              Cursuri și lecții pentru
              <br />
              clasele I – II
            </h2>
            <Link
              href={ROUTES.AUTH.REGISTER}
              className={cn(styles.btn, styles.btnDark, styles.sectionCta, 'focus-ring')}
            >
              Explorează cursurile
              <ArrowIcon />
            </Link>
          </div>

          <div className={styles.subjectGrid}>
            {SUBJECT_ITEMS.map((item) => (
              <article key={item.title} className={styles.subjectCard} data-reveal>
                <h3 className={styles.subjectTitle}>{item.title}</h3>
                <p className={styles.subjectCopy}>{item.copy}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className={cn(styles.siteFooter, styles.container)}>
        <div className={styles.footerColumns}>
          <div className={styles.footerLogoCol}>
            <Link href={ROUTES.HOME} className={cn(styles.logoLink, 'focus-ring')} aria-label="EduPlay acasă">
              <BrandMark />
            </Link>
          </div>

          <ul className={styles.footerLinks}>
            <li>
              <Link href={ROUTES.HOME}>Acasă</Link>
            </li>
            <li>
              <a href="#jocuri">Jocuri</a>
            </li>
            <li>
              <Link href={ROUTES.AUTH.LOGIN}>Intră în cont</Link>
            </li>
            <li>
              <Link href={ROUTES.AUTH.REGISTER}>Creează cont</Link>
            </li>
          </ul>

          <ul className={styles.footerLinks}>
            <li>
              <a href="#rezumat">Progres clasă</a>
            </li>
            <li>
              <a href="#cursuri">Cursuri clasele I – II</a>
            </li>
            <li>
              <Link href={ROUTES.AUTH.STUDENT_LOGIN}>Acces elev cu cod</Link>
            </li>
          </ul>

          <ul className={styles.footerLinks}>
            <li className={styles.langItem}>Română (RO)</li>
            <li className={styles.langItem}>Gratuit pentru școli</li>
            <li className={styles.langItem}>Fără reclame și trackere</li>
          </ul>
        </div>

        <div className={styles.footerLegal}>
          <span>© {year} EduPlay România. Toate drepturile rezervate.</span>
          <span>Învățare prin joacă pentru clasele primare</span>
        </div>
      </footer>
    </div>
  );
}
