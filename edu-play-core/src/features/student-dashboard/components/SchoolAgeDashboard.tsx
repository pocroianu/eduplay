'use client'

import { QuestMap } from './quest-map'
import type { QuestLesson, QuestUnit } from './quest-map'
import type { StudentActivityCard } from './StudentActivitiesLane'

export interface SchoolAgeDashboardProps {
  profile: {
    full_name: string
    avatar_url?: string | null
  }
  className: string | null
  primarySubject: string | null
  stats: {
    lives: number
    weeklyXp: number
    streak: number
  }
  units: QuestUnit[]
  lessons: QuestLesson[]
  activities?: StudentActivityCard[]
}

function getFirstName(fullName: string): string {
  return fullName.split(' ')[0] || fullName
}

export function SchoolAgeDashboard({
  profile,
  className,
  primarySubject,
  stats,
  units,
  lessons,
  activities = [],
}: SchoolAgeDashboardProps) {
  return (
    <div>
      <QuestMap
      profile={{
        fullName: profile.full_name,
        firstName: getFirstName(profile.full_name),
        avatarUrl: profile.avatar_url ?? null,
        className,
        primarySubject,
      }}
      stats={stats}
      units={units}
      lessons={lessons}
      activities={activities}
      />
    </div>
  )
}
