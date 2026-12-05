'use client'

import OffsideSimulator from '@/components/OffsideSimulator'
import PositionsExplorer from '@/components/PositionsExplorer'
import FormationsExplorer from '@/components/FormationsExplorer'

export default function LessonInteractive({ kind }: { kind: string }) {
  if (kind === 'OffsideSimulator') return <OffsideSimulator />
  if (kind === 'PositionsPitch') return <PositionsExplorer />
  if (kind === 'FormationExplorer') return <FormationsExplorer />
  return null
}
