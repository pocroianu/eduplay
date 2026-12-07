import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthShell } from '@/shared/components/ui/kit';
import { AuthBrandPanel, AuthInlineLink, ForgotPasswordForm } from '@/features/auth';
import { ROUTES } from '@/shared/lib/constants/routes';
import { getServerLanguage, getServerTranslation } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  return {
    title: await getServerTranslation(lang, 'auth', 'forgotPassword.metadata.title'),
    description: await getServerTranslation(
      lang,
      'auth',
      'forgotPassword.metadata.description',
    ),
  };
}

export default async function ForgotPasswordPage() {
  const lang = await getServerLanguage();
  const [
    title,
    subtitle,
    heroTitle,
    heroBody,
  ] = await Promise.all([
    getServerTranslation(lang, 'auth', 'forgotPassword.page.title'),
    getServerTranslation(lang, 'auth', 'forgotPassword.page.subtitle'),
    getServerTranslation(lang, 'auth', 'forgotPassword.page.hero.title'),
    getServerTranslation(lang, 'auth', 'forgotPassword.page.hero.body'),
  ]);

  return (
    <AuthShell
      title={title}
      subtitle={subtitle}
      heroSlot={
        <ForgotPasswordHero title={heroTitle} body={heroBody} />
      }
      footerSlot={<ForgotPasswordFooter />}
    >
      <Suspense fallback={null}>
        <ForgotPasswordForm />
      </Suspense>
    </AuthShell>
  );
}

function ForgotPasswordHero({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return <AuthBrandPanel title={title} body={body} />;
}

async function ForgotPasswordFooter() {
  const lang = await getServerLanguage();
  const [prompt, backToLogin] = await Promise.all([
    getServerTranslation(lang, 'auth', 'forgotPassword.page.rememberedPrompt'),
    getServerTranslation(lang, 'auth', 'forgotPassword.page.backToLogin'),
  ]);

  return (
    <p className="text-center text-on-surface-variant font-medium">
      {prompt}{' '}
      <AuthInlineLink href={ROUTES.AUTH.LOGIN}>
        {backToLogin}
      </AuthInlineLink>
    </p>
  );
}
