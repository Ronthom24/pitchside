import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Pitchside: football, explained', short_name: 'Pitchside', start_url: '/?source=pwa', scope: '/', display: 'standalone',
    background_color: '#080d0b', theme_color: '#080d0b', description: 'Learn football, understand matches, play daily.',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [{ name: 'Daily puzzle', url: '/daily' }, { name: 'Continue learning', url: '/learn' }],
  }
}
