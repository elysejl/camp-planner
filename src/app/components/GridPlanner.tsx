'use client'

import { useGrid, cycleCell } from '@/store'
import Palette from './Palette'

const CELL_COLORS = [
  'bg-neutral-800 hover:bg-neutral-700',       // 0: empty
  'bg-amber-700 hover:bg-amber-600',            // 1: ground floor
  'bg-amber-500 hover:bg-amber-400',            // 2: ground + 2nd floor
  'bg-amber-500/50 hover:bg-amber-400/50',      // 3: 2nd floor open (no subfloor)
]

const CELL_LABELS = ['', '1', '2', '2○']

export default function GridPlanner() {
  const grid = useGrid()

  return (
    <div className="w-72 bg-black/60 backdrop-blur border-r border-sand-dark/30 flex flex-col">
      <div className="p-3 border-b border-sand-dark/30">
        <h2 className="text-sand text-sm font-bold uppercase tracking-wider">Duxel Grid</h2>
        <p className="text-xs text-sand-dark mt-1">Click: cycle empty → 1F → 2F → empty</p>
      </div>

      <div className="p-3 flex-1 flex items-start justify-center overflow-auto">
        <div
          className="grid gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(${grid.cols}, 1fr)`,
          }}
        >
          {grid.cells.map((row, ri) =>
            row.map((cell, ci) => (
              <button
                key={`${ri}-${ci}`}
                onClick={() => cycleCell(ri, ci)}
                className={`w-6 h-6 rounded-sm text-[10px] font-bold transition-colors
                  ${CELL_COLORS[cell]}
                  ${cell > 0 ? 'text-black/60' : 'text-transparent'}`}
                title={`Row ${ri}, Col ${ci} — ${['Empty', 'Ground', '2 Floors', '2F Open'][cell]}`}
              >
                {CELL_LABELS[cell]}
              </button>
            ))
          )}
        </div>
      </div>

      <div className="p-3 border-t border-sand-dark/30">
        <div className="flex gap-2 text-xs text-sand-light/60">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-neutral-800 inline-block" /> Empty
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-amber-700 inline-block" /> 1F
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" /> 2F
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-amber-500/50 inline-block" /> Open
          </span>
        </div>
      </div>

      <Palette />
    </div>
  )
}
