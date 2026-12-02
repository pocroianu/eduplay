import { AdminPlaceholderPage } from '@/features/admin/components/AdminPlaceholderPage'

export const dynamic = 'force-dynamic'

export default function AdminFlagsPage() {
  return (
    <AdminPlaceholderPage
      eyebrow="PANOU ADMINISTRATIV / FUNCȚIONALITĂȚI"
      title="Funcționalități"
      subtitle="Activează, dezactivează sau țintește lansările graduale."
      icon="ToggleRight"
      trackingTicket="EDU-70"
    />
  )
}
