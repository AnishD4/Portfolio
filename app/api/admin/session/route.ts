import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

export function GET(request: NextRequest) {
  return NextResponse.json({ admin: isAdmin(request) }, { headers: { 'Cache-Control': 'no-store' } })
}
