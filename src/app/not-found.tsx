import Link from 'next/link'
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="eyebrow">Offside</p>
      <h1 className="mt-2 font-display text-4xl text-chalk-50">That page isn&apos;t on the pitch</h1>
      <p className="mt-3 text-chalk-400">The link may be old, or the page hasn&apos;t been written yet.</p>
      <Link href="/" className="btn btn-primary mt-6">Back to the start</Link>
    </div>
  )
}
