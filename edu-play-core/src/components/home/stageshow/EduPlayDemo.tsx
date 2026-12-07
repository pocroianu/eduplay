'use client'

// EduPlay in action, told as one loop on the landing hero.
//
// Teacher taps "Trimite" on a Numere activity for Clasa I -> on Maria's phone
// the Numere lesson node unlocks and turns current -> she taps it, the node
// completes and a star lands -> the teacher view rolls up: Maria is done and
// the class goes from 17 to 18 of 24.
//
// Gold copied: examples/device-pair (a window with a phone straddling its edge),
// framed as "stage with gutters" on a colored ground.
// Kit: ./kit (MIT, Stageshow). Look: EduPlay tokens mapped in eduplay-demo.css.

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Hash, Lock, Palette, Pause, Play, Star, TextAa, UsersThree } from '@phosphor-icons/react'
import { Avatar, Badge, Bar, Button, Card, Count, Icon, Meter, Phone, Roll, Row, Stage, Text, Window, type Act } from './kit'
import './eduplay-demo.css'

type Maria = 'doing' | 'done'

type S = {
  sent: boolean
  unlocked: boolean
  done: boolean
  star: boolean
  stars: number
  maria: Maria
  count: number
}

const TOTAL = 24
const START: S = { sent: false, unlocked: false, done: false, star: false, stars: 12, maria: 'doing', count: 17 }
// The frame most people see: the result is on screen, nothing mid-change
const POSTER: S = { sent: true, unlocked: true, done: true, star: true, stars: 13, maria: 'done', count: 18 }

const REST = { wide: { x: 330, y: 392 }, compact: { x: 40, y: 270 } }

async function script(a: Act<S>) {
  await a.wait(1000)

  // 1. The teacher sends the activity to the class
  a.mark('send')
  await a.click('send')
  await a.set({ sent: true })
  await a.wait(700)

  // 2. On Maria's phone the lesson node wakes up
  await a.set({ unlocked: true })
  await a.wait(1500)

  // 3. She taps it: the node completes, the star lands, the counter follows
  a.mark('tap')
  await a.click('node')
  await a.set({ done: true })
  await a.wait(450)
  await a.set({ star: true })
  await a.wait(500)
  await a.set({ stars: 13 })
  await a.wait(900)

  // 4. The teacher view rolls up
  a.mark('rollup')
  await a.set({ maria: 'done' })
  await a.wait(350)
  await a.set({ count: 18 })
  await a.move('rest')
  await a.wait(3000)

  // Put it back as one quick motion, last change first
  await a.set({ count: 17 })
  await a.set({ maria: 'doing' })
  await a.wait(120)
  await a.set({ stars: 12, star: false })
  await a.wait(120)
  await a.set({ done: false })
  await a.wait(120)
  await a.set({ unlocked: false })
  await a.wait(120)
  await a.set({ sent: false })
  await a.wait(500)
}

export function EduPlayDemo() {
  const { t } = useTranslation('landing')
  // Pausing drops the script, so the stage rests on its poster frame (the result on screen).
  const [paused, setPaused] = useState(false)

  return (
    <div className="eph relative">
      <button
        type="button"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
        className="absolute right-3 top-3 z-10 inline-flex min-h-11 items-center gap-2 rounded-full border border-outline bg-surface-container-lowest px-4 text-sm font-semibold text-on-surface hover:bg-surface-hover focus-ring"
      >
        {paused ? <Play weight="fill" size={16} aria-hidden /> : <Pause weight="fill" size={16} aria-hidden />}
        {paused ? t('lp.hero.play') : t('lp.hero.pause')}
      </button>
      <div role="img" aria-label={t('hero.demo.ariaLabel')}>
      <Stage
        width={700}
        height={460}
        compact={{ below: 560, width: 358, height: 660 }}
        initial={START}
        poster={POSTER}
        script={paused ? undefined : script}
        cursor={{ at: REST, style: 'touch', ripple: true }}
        keys="bottom"
      >
        {(s, _rect, layout) => {
          const compact = layout === 'compact'
          return (
            <>
              <Window url="eduplay.ro" className="eph-win">
                <div className="eph-app">
                  {!compact && (
                    <aside className="eph-rail" aria-hidden>
                      <span className="eph-rail__item" data-active>
                        <UsersThree weight="fill" size={18} />
                      </span>
                      {[1, 2, 3].map((i) => (
                        <Bar key={i} w={18} h={18} r={6} tone={2} />
                      ))}
                    </aside>
                  )}

                  <div className="eph-main">
                    <div className="eph-head">
                      <Text className="eph-class">{t('hero.demo.class')}</Text>
                      <Text className="eph-faint">{t('hero.demo.students')}</Text>
                    </div>

                    <Card pad="small" className="eph-card eph-activity">
                      <span className="eph-tile" aria-hidden>
                        <Hash weight="fill" size={20} />
                      </span>
                      <div className="eph-activity__text">
                        <Text className="eph-title">{t('hero.demo.activity')}</Text>
                        <Text className="eph-faint">{t('hero.demo.activityMeta')}</Text>
                      </div>
                      <Button
                        data-target="send"
                        role="presentation"
                        variant="primary"
                        size="large"
                        className="eph-send"
                        icon={s.sent ? <Icon name="check" filled /> : undefined}
                      >
                        {s.sent ? t('hero.demo.sent') : t('hero.demo.send')}
                      </Button>
                    </Card>

                    <Card pad="small" className="eph-card eph-progress">
                      <Text className="eph-faint">{t('hero.demo.progress')}</Text>
                      <div className="eph-figure">
                        <Count className="eph-big" value={s.count} />
                        <Text className="eph-of">{t('hero.demo.of', { total: TOTAL })}</Text>
                      </div>
                      <Meter value={s.count / TOTAL} />
                    </Card>

                    {(
                      <div className="eph-list" data-crop>
                        <Row
                          className="eph-student"
                          selected={s.maria === 'done'}
                          lead={<Avatar name="Maria" size={26} />}
                          title={<Text>Maria</Text>}
                        >
                          <span className="eph-state">
                            <Badge tone={s.maria === 'done' ? 'success' : 'warning'}>
                              <Roll variant="fade">{s.maria === 'done' ? t('hero.demo.done') : t('hero.demo.doing')}</Roll>
                            </Badge>
                          </span>
                        </Row>
                        <Row
                          className="eph-student"
                          lead={<Avatar name="Andrei" size={26} />}
                          title={<Text>Andrei</Text>}
                        >
                          <span className="eph-state">
                            <Badge tone="success">{t('hero.demo.done')}</Badge>
                          </span>
                        </Row>
                        {[64].map((w, i) => (
                          <Row key={i} className="eph-student" lead={<Avatar plain size={26} />} title={<Bar w={w} h={7} tone={3} />} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Window>

              <Phone width={compact ? 262 : 212} frame="clay" status island className="eph-phone">
                <div className="eph-kid">
                  <div className="eph-kid__head">
                    <Text className="eph-hello">{t('hero.demo.greeting')}</Text>
                    <span className="eph-stars">
                      <Star weight="fill" size={22} />
                      <Roll variant="fade">{String(s.stars)}</Roll>
                    </span>
                  </div>

                  <div className="eph-path" aria-hidden>
                    <Node kind="done" x={200} y={0}>
                      <Palette weight="fill" size={38} />
                    </Node>
                    <Node kind="done" x={104} y={116}>
                      <TextAa weight="fill" size={38} />
                    </Node>
                    <div className="eph-pos" style={{ left: 200, top: 232 }}>
                      <Node kind={s.done ? 'done' : s.unlocked ? 'current' : 'locked'} target="node">
                        <span className="eph-glyph" data-on={!s.unlocked || undefined}><Lock weight="fill" size={34} /></span>
                        <span className="eph-glyph" data-on={(s.unlocked && !s.done) || undefined}><Hash weight="fill" size={38} /></span>
                        <span className="eph-glyph" data-on={s.done || undefined}><Check weight="bold" size={40} /></span>
                      </Node>
                      <span className="eph-star" data-on={s.star || undefined}>
                        <Star weight="fill" size={22} />
                      </span>
                      <span className="eph-tag" data-on={s.unlocked || undefined} data-done={s.star || undefined}>
                        <Roll variant="fade">{s.star ? t('hero.demo.bravo') : t('hero.demo.new')}</Roll>
                      </span>
                      <span className="eph-label" data-on={s.unlocked || undefined}>{t('hero.demo.activity')}</span>
                    </div>
                    <Node kind="locked" x={104} y={372}>
                      <Lock weight="fill" size={34} />
                    </Node>
                    <Node kind="locked" x={200} y={488}>
                      <Lock weight="fill" size={34} />
                    </Node>
                  </div>
                </div>
              </Phone>

              <span data-target="rest" className="eph-rest" style={REST[layout] ? { left: REST[layout].x, top: REST[layout].y } : undefined} />
            </>
          )
        }}
      </Stage>
      </div>
      <p className="sr-only">{t('hero.demo.description')}</p>
    </div>
  )
}

type NodeProps = { kind: 'done' | 'current' | 'locked'; x?: number; y?: number; target?: string; children: React.ReactNode }

function Node({ kind, x, y, target, children }: NodeProps) {
  const placed = x !== undefined && y !== undefined
  return (
    <span className="eph-node" data-kind={kind} data-target={target} data-cursor="pointer" style={placed ? { position: 'absolute', left: x, top: y } : undefined}>
      <span className="eph-node__ring" />
      <span className="eph-node__face">{children}</span>
    </span>
  )
}
