import type { Metadata } from 'next'
import JournalView from './JournalView'

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Atharv Dhore’s personal journal — unlocked by solving the hidden capture-the-flag.',
  alternates: { canonical: '/journal' },
  robots: { index: false, follow: false },
}

export default function JournalPage() {
  return (
    <div className="wrap min-h-screen pb-28 pt-32">
      <h1 className="sr-only">Atharv&apos;s journal</h1>
      <JournalView />
    </div>
  )
}
