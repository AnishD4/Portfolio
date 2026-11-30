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
    return NextResponse.json({ success: true, entries, count: entries.length })
  } catch (error) {
    console.error('Error fetching guestbook entries:', error)
    return NextResponse.json({ success: false, entries: [], error: 'Failed to fetch entries' }, { status: 500 })
  }
}
