export interface CampComponent {
  id: string
  type: ComponentType
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  label?: string
}

export type ComponentType = 'duxel' | 'beam' | 'subfloor' | 'node'

export interface ComponentDef {
  type: ComponentType
  label: string
  color: string
  size: [number, number, number]
  icon: string
}
