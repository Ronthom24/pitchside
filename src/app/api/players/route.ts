import { NextResponse } from 'next/server'
import { searchPlayers } from '@/lib/players/db'

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q') ?? ''
  return NextResponse.json({ hits: await searchPlayers(q) }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' } })
}
