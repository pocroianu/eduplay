/**
 * Stored `classes.grade_level` values. The column is free text (no CHECK), so
 * rows written before the Romanian levels keep working: legacy values stay
 * valid and keep their own display label.
 */
export const LEGACY_GRADE_LEVELS = ['preschool', 'kindergarten'] as const

/** Levels offered when creating a class, in school order (Romanian system). */
export const CLASS_GRADE_LEVELS = [
  'grupa-mica',
  'grupa-mijlocie',
  'grupa-mare',
  'clasa-pregatitoare',
  'grade-1',
  'grade-2',
  'grade-3',
  'grade-4',
] as const

/** Every value a class may carry, for validation and display lookups. */
export const GRADE_LEVELS = [...LEGACY_GRADE_LEVELS, ...CLASS_GRADE_LEVELS] as const

export type GradeLevel = (typeof GRADE_LEVELS)[number]
