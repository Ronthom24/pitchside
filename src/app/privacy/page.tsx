import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Privacy' }

export default function Privacy() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl font-semibold text-chalk-50">Privacy</h1>
      <div className="prose-ps mt-6 text-chalk-200">
        <p>Short version: we keep the minimum needed to remember your progress.</p>
        <h2>As a guest</h2>
        <p>Your progress, followed clubs and streak are stored in your browser only. Nothing is sent to us.</p>
        <h2>With an account</h2>
        <p>We store your email (for sign-in), your progress, follows, predictions and league memberships. You can ask for deletion at any time and everything tied to your account is removed.</p>
        <h2>Notifications</h2>
        <p>Match-day notifications are opt-in. We store the push address your browser gives us and which clubs you follow, and nothing else.</p>
        <h2>Analytics</h2>
        <p>If enabled, we use a cookie-less, privacy-friendly analytics tool that doesn&apos;t track you across sites or build profiles.</p>
      </div>
    </article>
  )
}
