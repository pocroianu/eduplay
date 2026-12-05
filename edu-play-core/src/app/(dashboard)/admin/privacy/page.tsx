import { AdminPlaceholderPage } from '@/features/admin/components/AdminPlaceholderPage'

export const dynamic = 'force-dynamic'

export default function AdminPrivacyPage() {
  return (
    <AdminPlaceholderPage
      eyebrow="Panou administrativ / Confidențialitate"
      title="Confidențialitate"
      subtitle="Cereri GDPR, perioade de grație și controale de export."
      icon="Gavel"
      trackingTicket="EDU-72"
    />
  )
}
