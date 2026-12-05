export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN
  if (!dsn) return
  const S = await import('@sentry/nextjs')
  S.init({ dsn, tracesSampleRate: 0.05 })
}

export async function onRequestError(err: unknown, request: { path: string }) {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return
  const S = await import('@sentry/nextjs')
  S.captureException(err, { extra: { path: request.path } })
}
