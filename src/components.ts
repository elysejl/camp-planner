import { ComponentDef } from '@/types'

const BEAM_LEN = 7 + 7 / 12 // 7'7"

export const COMPONENT_DEFS: ComponentDef[] = [
  {
    type: 'duxel',
    label: 'Duxel',
    color: '#b8860b',
    size: [BEAM_LEN, BEAM_LEN, BEAM_LEN], // cube
    icon: '▣',
  },
  {
    type: 'beam',
    label: 'Beam',
    color: '#b8860b',
    size: [4 / 12, 4 / 12, BEAM_LEN],
    icon: '🪵',
  },
  {
    type: 'subfloor',
    label: 'Subfloor',
    color: '#d2b48c',
    size: [4, 0.0625, 8],
    icon: '▬',
  },
  {
    type: 'node',
    label: 'Node',
    color: '#708090',
    size: [0.5, 0.5, 0.5],
    icon: '✦',
  },
]

export function getComponentDef(type: string): ComponentDef {
  return COMPONENT_DEFS.find(d => d.type === type) || COMPONENT_DEFS[0]
}
