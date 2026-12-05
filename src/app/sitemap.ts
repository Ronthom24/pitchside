import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { lessons, clubs, clubDirectory, dataset, players, competitions } from '@/lib/content'
import { classics } from '@/lib/classics'

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ['', '/start', '/learn', '/explore', '/glossary', '/tactics', '/positions', '/formations', '/clubs', '/clubs/all', '/players', '/competitions', '/history', '/about', '/today', '/analyst', '/classics', '/daily', '/play', '/matches', '/context']
  return [
    ...fixed.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'weekly' as const })),
    ...lessons.map((l) => ({ url: `${SITE_URL}/learn/${l.id}` })),
    ...clubs.map((c) => ({ url: `${SITE_URL}/clubs/${c.id}` })),
    ...clubDirectory.map((c) => ({ url: `${SITE_URL}/clubs/${c.id}` })),
    ...dataset.countries.map((c) => ({ url: `${SITE_URL}/clubs/country/${c.id}` })),
    ...players.map((p) => ({ url: `${SITE_URL}/players/${p.id}` })),
    ...classics.map((c) => ({ url: `${SITE_URL}/classics/${c.id}` })),
    ...competitions.map((c) => ({ url: `${SITE_URL}/competitions/${c.id}` })),
  ]
}
