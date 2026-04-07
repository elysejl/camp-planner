'use client'

import { ViewMode } from '@/store'
import { useGrid, clearGrid, exportGrid, importGrid } from '@/store'

interface Props {
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
}

export default function Toolbar({ mode, onModeChange }: Props) {
  const grid = useGrid()

  const duxelCount = grid.cells.flat().reduce((sum, c) => sum + c, 0)

  function handleExport() {
    const json = exportGrid()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'wonderfuck-2025.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => importGrid(reader.result as string)
      reader.readAsText(file)
    }
    input.click()
  }

  return (
    <div className="h-11 bg-black/60 backdrop-blur border-b border-sand-dark/30 flex items-center px-4 gap-2">
      <h1 className="text-sand font-bold text-sm mr-3">{grid.name}</h1>

      <div className="flex bg-black/40 rounded overflow-hidden">
        <button
          onClick={() => onModeChange('layout')}
          className={`px-3 py-1 text-xs font-medium transition-colors ${
            mode === 'layout' ? 'bg-sand text-black' : 'text-sand-light/60 hover:text-sand-light'
          }`}
        >
          Grid
        </button>
        <button
          onClick={() => onModeChange('3d')}
          className={`px-3 py-1 text-xs font-medium transition-colors ${
            mode === '3d' ? 'bg-sand text-black' : 'text-sand-light/60 hover:text-sand-light'
          }`}
        >
          3D
        </button>
      </div>

      <div className="w-px h-5 bg-sand-dark/30" />
      <div className="flex-1" />

      <span className="text-xs text-sand-dark">{duxelCount} duxels</span>
      <button onClick={handleImport} className="px-2 py-1 text-xs bg-sand-dark/30 text-sand-light rounded hover:bg-sand-dark/50">Import</button>
      <button onClick={handleExport} className="px-2 py-1 text-xs bg-sand-dark/30 text-sand-light rounded hover:bg-sand-dark/50">Export</button>
      <button
        onClick={() => { if (confirm('Clear all duxels?')) clearGrid() }}
        className="px-2 py-1 text-xs bg-red-900/30 text-red-300 rounded hover:bg-red-900/50"
      >
        Clear
      </button>
    </div>
  )
}
