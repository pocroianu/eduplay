import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import landing from '../../../../../edu-play-core/public/locales/ro/landing.json'
import './tokens.css'
import { EduPlayDemo } from './EduPlayDemo'

i18n.use(initReactI18next).init({ lng: 'ro', resources: { ro: { landing } }, defaultNS: 'landing', interpolation: { escapeValue: false } })

export default function EduPlayExample() {
  return <div style={{ padding: 24, background: 'var(--color-primary-wash)' }}><EduPlayDemo /></div>
}
