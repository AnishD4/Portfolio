import type { Metadata } from 'next'
import AdminJournal from './AdminJournal'

export const metadata: Metadata = {
  title: 'Journal Admin',
  alternates: { canonical: '/admin' },
}

export default function AdminPage() {
  return (
    <div className="px-4 pb-20 sm:px-6">
      <h1 className="sr-only">Journal admin</h1>
      <AdminJournal />
    </div>
  )
}
