'use client';

import Link from 'next/link';
import { Icon } from '@/shared/components/ui/Icon';
import type { IconName } from '@/shared/components/ui/Icon.registry';
import { ROUTES } from '@/shared/lib/constants/routes';

export interface StudentActivityCard {
  id: string;
  typeId: string;
  title: string;
  description: string;
  icon: IconName;
}

export interface StudentActivitiesLaneProps {
  activities: StudentActivityCard[];
}

export function StudentActivitiesLane({
  activities,
}: StudentActivitiesLaneProps) {
  return (
    <section aria-labelledby="student-activities-heading">
      <h2
        id="student-activities-heading"
        className="mb-2 font-headline text-[20px] font-bold text-on-surface"
      >
        Activități de clasă
      </h2>

      {activities.length === 0 ? (
        <div className="rounded-clay bg-surface-container p-4">
          <p className="text-[18px] font-medium text-on-surface-variant">
            Nu ai activități creative de făcut acum.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {activities.map((activity) => (
            <li key={activity.id} className="clay clay-press overflow-hidden bg-surface-container-lowest">
              <Link
                href={ROUTES.STUDENT.ACTIVITY_PLAY(activity.id)}
                className="flex min-h-16 items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-primary-wash focus-ring"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-deep"
                >
                  <Icon name={activity.icon} weight="fill" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[18px] font-semibold text-on-surface">
                    {activity.title}
                  </span>
                  <span className="block truncate text-[18px] font-normal text-on-surface-variant">
                    {activity.description}
                  </span>
                </span>
                <Icon
                  name="ArrowRight"
                  size={18}
                  className="shrink-0 text-on-surface-variant"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
