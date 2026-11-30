import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/adminAuth'
import { getEntries } from '@/lib/guestbook'

async function verifyAdmin(request: NextRequest): Promise<boolean> {
  return isAdmin(request)
}

export async function GET(request: NextRequest) {
  const admin = await verifyAdmin(request)
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const entries = await getEntries()

    // Generate CSV
    const headers = ['ID', 'Name', 'Company', 'Email', 'Message', 'Created At', 'IP']
    const csvRows = [headers.join(',')]

    for (const entry of entries) {
      const row = [
        entry.id,
        `"${entry.name.replace(/"/g, '""')}"`,
        `"${(entry.company || '').replace(/"/g, '""')}"`,
        `"${entry.email.replace(/"/g, '""')}"`,
        `"${(entry.message || '').replace(/"/g, '""')}"`,
        entry.createdAt,
        entry.ip,
      ]
      csvRows.push(row.join(','))
    }

    const csv = csvRows.join('\n')

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="guestbook-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('Error generating CSV:', error)
    return NextResponse.json({ success: false, error: 'Failed to generate CSV' }, { status: 500 })
  }
}
