import { GRADE_LEVELS } from '@/shared/lib/constants/grade-levels'

import type { Language } from './config'
import { getServerTranslation } from './server'

/** Localized labels for every known grade level; unknown stored values fall back to the raw text. */
export async function getGradeLevelLabeler(lang: Language): Promise<(value: string | null) => string | null> {
  const entries = await Promise.all(
    GRADE_LEVELS.map(async (level) => [level, await getServerTranslation(lang, 'teacher', `classes.gradeLevel.${level}`)] as const),
  )
  const labels = new Map<string, string>(entries)
  return (value) => (value ? (labels.get(value) ?? value) : null)
}
