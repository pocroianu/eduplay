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
    <div className="text-primary-deep">
      <h2 className="font-headline text-2xl font-bold leading-tight tracking-tight md:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed md:text-lg">{body}</p>
      {features.length > 0 ? (
        <ul className="mt-5 flex flex-col gap-3">
          {features.map((item) => (
            <li key={item.label} className="flex items-center gap-3 text-sm font-semibold md:text-base">
              <Icon name={item.icon} weight="fill" aria-hidden className="text-primary-deep" />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
