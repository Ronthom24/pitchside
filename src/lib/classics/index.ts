import type { Classic } from './derive'
import a from '../../../content/classics/2018-world-cup-final.json'
import b from '../../../content/classics/2022-world-cup-final.json'
import c from '../../../content/classics/euro-2024-final.json'

export const classics = [a, b, c] as unknown as Classic[]
export const getClassic = (id: string) => classics.find((x) => x.id === id)
