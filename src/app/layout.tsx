import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Inter } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import StateProvider from '@/lib/state/store'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import ServiceWorker from '@/components/ServiceWorker'
import { SITE_URL, SITE_NAME, TAGLINE } from '@/lib/site'

const head = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-head', display: 'swap' })
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: football, explained`, template: `%s · ${SITE_NAME}` },
  description: `${TAGLINE} A learning path, match primers and daily games for people new to football and the ones who want to understand it.`,
  applicationName: SITE_NAME,
  manifest: '/manifest.webmanifest',
  openGraph: { type: 'website', siteName: SITE_NAME, title: `${SITE_NAME}: football, explained`, description: TAGLINE },
  twitter: { card: 'summary_large_image' },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'black-translucent' },
}
export const viewport: Viewport = { themeColor: '#f5f1e8', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-flood-400 focus:px-4 focus:py-2 focus:text-chalk-50">Skip to content</a>
        <StateProvider>
          <SiteHeader />
          <main id="main" className="min-h-[70vh] pb-20 md:pb-0">{children}</main>
          <SiteFooter />
          <ServiceWorker />
        </StateProvider>
        {plausible && <Script defer data-domain={plausible} src="https://plausible.io/js/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  )
}
