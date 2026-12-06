import Link from 'next/link'

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/[0.07] pb-24 pt-10 text-sm text-chalk-400 md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-lg text-chalk-50">Pitch<span className="text-grass-400 underline underline-offset-2">side</span></p>
          <p className="mt-2 max-w-sm">Football, explained: the why behind every match, club and player. Badges are generated from kit patterns; Pitchside is not affiliated with any club or league.</p>
        </div>
        <div>
          <p className="mb-2 font-semibold text-chalk-200">Learn</p>
          <ul className="space-y-1.5"><li><Link href="/learn">Learning path</Link></li><li><Link href="/glossary">Glossary</Link></li><li><Link href="/tactics">Tactics</Link></li><li><Link href="/classics">Classic matches</Link></li></ul>
        </div>
        <div>
          <p className="mb-2 font-semibold text-chalk-200">About</p>
          <ul className="space-y-1.5"><li><Link href="/about">How we handle data</Link></li><li><Link href="/privacy">Privacy</Link></li><li><Link href="/explore">Everything else</Link></li></ul>
        </div>
      </div>
    </footer>
  )
}
