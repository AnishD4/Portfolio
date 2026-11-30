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
    <div className="min-h-screen px-4 pb-24 pt-28 text-[#eef0f6] sm:px-6 sm:pt-32">
      <h1 className="sr-only">Atharv&apos;s journal</h1>
      <JournalView />
    </div>
  )
}
