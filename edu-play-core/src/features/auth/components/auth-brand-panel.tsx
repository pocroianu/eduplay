import type { ReactNode } from 'react';
import { Icon } from '@/shared/components/ui/Icon';
import type { IconName } from '@/shared/components/ui/Icon.registry';

export interface AuthBrandPanelFeature {
  icon: IconName;
  label: string;
}

export interface AuthBrandPanelProps {
  /** Headline; pass a node to break the line deliberately. */
  title: ReactNode;
  body: string;
  features?: ReadonlyArray<AuthBrandPanelFeature>;
}

/**
 * Left-hand brand panel shared by login, register and forgot-password: plain
 * text on the page surface (no card, no nested boxes) so the form card is the
 * only container on screen.
 */
export function AuthBrandPanel({ title, body, features = [] }: AuthBrandPanelProps) {
  return (
    <div className="rounded-2xl bg-gold-soft p-6 text-on-surface md:p-8">
      <h2 className="font-headline text-2xl font-bold leading-tight tracking-tight text-on-surface md:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-on-surface-variant md:text-lg">{body}</p>
      {features.length > 0 ? (
        <ul className="mt-5 flex flex-col gap-3">
          {features.map((item) => (
            <li key={item.label} className="flex items-center gap-3 text-sm font-semibold text-on-surface md:text-base">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest text-primary-deep shadow-soft-sm"
              >
                <Icon name={item.icon} weight="fill" size={16} aria-hidden />
              </span>
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-6 overflow-hidden rounded-xl bg-surface-container-lowest/70 p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/juice/landing/classroom-scene.webp"
          alt="Copii care învață împreună prin joacă în EduPlay"
          width={560}
          height={420}
          className="h-auto w-full rounded-lg object-cover"
        />
      </div>
    </div>
  );
}
