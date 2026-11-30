import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin',
  description: 'Private administration area.',
  robots: { index: false, follow: false, nocache: true },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="pt-24">{children}</div>
}
