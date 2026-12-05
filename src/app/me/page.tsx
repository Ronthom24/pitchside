import type { Metadata } from 'next'
import MeDashboard from '@/components/MeDashboard'
export const metadata: Metadata = { title: 'Me', robots: { index: false } }
export default function Me() { return <MeDashboard /> }
