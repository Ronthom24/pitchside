import type { Metadata } from 'next'
import Onboarding from '@/components/Onboarding'
export const metadata: Metadata = { title: 'Start in 60 seconds', description: 'Six quick questions give you a personal learning path and a club shortlist.' }
export default function Start() { return <Onboarding /> }
