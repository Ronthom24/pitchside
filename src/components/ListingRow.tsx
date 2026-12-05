import Link from 'next/link'

export interface ListingRowData { id: string; name: string; city: string | null; founded_year: number | null; league: string | null }

export default function ListingRow({ c }: { c: ListingRowData }) {
  return (
    <li className="min-w-0">
      <Link href={`/clubs/${c.id}`} className="surface surface-hover block h-full p-3">
        <span className="block truncate font-semibold text-chalk-50">{c.name}</span>
        <span className="block truncate text-xs text-chalk-400">{[c.city, c.founded_year ? `founded ${c.founded_year}` : null].filter(Boolean).join(' · ') || 'Details not on record'}</span>
      </Link>
    </li>
  )
}
