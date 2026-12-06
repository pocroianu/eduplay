'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AuthShell,
  SegmentedTabs,
  type SegmentedTab,
} from '@/shared/components/ui/kit';
import { AuthBrandPanel, AuthInlineLink, RegisterForm, ParentRegisterForm } from '@/features/auth';
import { ROUTES } from '@/shared/lib/constants/routes';
import { Icon } from '@/shared/components/ui/Icon';
import type { IconName } from '@/shared/components/ui/Icon.registry';

export default function RegisterPage() {
  const { t } = useTranslation('auth');
  const [role, setRole] = useState<'teacher' | 'parent'>('teacher');

  const tabs: SegmentedTab[] = [
    { value: 'teacher', label: t('register.page.tabs.teacher'), icon: 'GraduationCap' },
    { value: 'parent', label: t('register.page.tabs.parent'), icon: 'Users' },
  ];

  return (
    <AuthShell
      title={t('register.page.title')}
      subtitle={t('register.page.subtitle')}
      heroSlot={<RegisterHero />}
      footerSlot={<RegisterFooter />}
    >
      <div className="flex flex-col gap-5">
        <SegmentedTabs
          tabs={tabs}
          value={role}
          onChange={(next) => setRole(next as 'teacher' | 'parent')}
          ariaLabel={t('register.page.roleTabsLabel')}
        />

        {role === 'teacher' ? <RegisterForm /> : <ParentRegisterForm />}

        {role === 'teacher' && (
          <p className="flex items-start gap-2 text-sm leading-relaxed text-on-surface-variant">
            <Icon name="GraduationCap" size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
            <span>
              <span className="font-semibold text-on-surface">
                {t('register.page.teacherHelper.title')}
              </span>
              {' '}
              {t('register.page.teacherHelper.body')}
            </span>
          </p>
        )}
      </div>
    </AuthShell>
  );
}

function RegisterHero() {
  const { t } = useTranslation('auth');
  const features: ReadonlyArray<{ icon: IconName; label: string }> = [
    { icon: 'ShieldCheck', label: t('register.page.hero.features.gdpr') },
    { icon: 'GraduationCap', label: t('register.page.hero.features.curriculum') },
    { icon: 'Heart', label: t('register.page.hero.features.teachers') },
  ];

  return (
    <AuthBrandPanel
      title={
        <>
          {t('register.page.hero.titleLine1')}
          <br />
          {t('register.page.hero.titleLine2')}
        </>
      }
      body={t('register.page.hero.subtitle')}
      features={features}
    />
  );
}

function RegisterFooter() {
  const { t } = useTranslation('auth');
  return (
    <p className="text-center text-on-surface-variant font-medium">
      {t('register.page.alreadyHaveAccount')}{' '}
      <AuthInlineLink href={ROUTES.AUTH.LOGIN}>
        {t('register.page.loginLink')}
      </AuthInlineLink>
    </p>
  );
}
