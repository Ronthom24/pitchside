// Error monitoring: loaded lazily, and only when a DSN is configured, so it costs nothing otherwise.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN
if (dsn) import('@sentry/nextjs').then((S) => S.init({ dsn, tracesSampleRate: 0.05 }))
