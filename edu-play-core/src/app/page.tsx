import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { HomePage } from '@/components/home/HomePage'
import { I18nProvider } from '@/lib/i18n/I18nProvider'
import { getServerLanguage, preloadNamespaces } from '@/lib/i18n/server'
import { ROUTES } from '@/shared/lib/constants'

const TITLE = 'EduPlay: jocuri educaționale gratuite pentru clasele primare'
const DESCRIPTION =
  'Jocuri educaționale în limba română pentru copii de 3–12 ani. Profesorii trimit activități, familiile văd progresul. Fără reclame și trackere.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    locale: 'ro_RO',
    siteName: 'EduPlay',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: '/mascot/pufi-happy.webp', alt: 'Pufi, mascota EduPlay' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/mascot/pufi-happy.webp'] },
}

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role === 'teacher') {
      redirect(ROUTES.TEACHER.DASHBOARD)
    } else if (profile?.role === 'student') {
      redirect(ROUTES.STUDENT.DASHBOARD)
    } else if (profile?.role === 'parent') {
      redirect(ROUTES.PARENT.DASHBOARD)
    } else if (profile?.role === 'admin') {
      redirect(ROUTES.ADMIN.DASHBOARD)
    }
  }

  const lang = await getServerLanguage()
  const resources = await preloadNamespaces(lang, ['landing'])

  return (
    <I18nProvider lang={lang} resources={resources}>
      <HomePage />
    </I18nProvider>
  )
}
