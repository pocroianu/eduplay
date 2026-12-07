// Copies the landing demo here so the playground (and film's kit-override check) sees kit CSS from /kit/
import fs from 'node:fs'
const src = '../../../../../edu-play-core/src/components/home/stageshow/'
let t = fs.readFileSync(new URL(src + 'EduPlayDemo.tsx', import.meta.url), 'utf8')
t = t.replace("'./kit'", "'../../kit'").replace("'use client'\n", '')
fs.writeFileSync(new URL('./EduPlayDemo.tsx', import.meta.url), t)
fs.copyFileSync(new URL(src + 'eduplay-demo.css', import.meta.url), new URL('./eduplay-demo.css', import.meta.url))
const g = fs.readFileSync(new URL('../../../../../edu-play-core/src/app/globals.css', import.meta.url), 'utf8')
const vars = [...g.matchAll(/^\s*(--color-[\w-]+:[^;]+;)/gm)].map((m) => m[1]).join('\n')
fs.writeFileSync(new URL('./tokens.css', import.meta.url), `@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700&family=Nunito:wght@400;600;700;800&display=swap');\n:root{${vars}\n--font-nunito:'Nunito';--font-baloo:'Baloo 2';}\n`)
