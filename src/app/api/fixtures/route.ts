import { NextResponse } from 'next/server'
import { getFixtures, toListItem } from '@/lib/football/data'

export const revalidate = 300

/** Slim fixture list for the "My clubs" feed. Public data only; filtering by followed clubs happens in the browser. */
export async function GET() {
  const { fixtures, meta } = await getFixtures()
  return NextResponse.json({ items: fixtures.map(toListItem), meta }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } })
}
