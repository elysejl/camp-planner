'use client'

import { useState } from 'react'
import { COMPONENT_DEFS } from '@/components'

const descriptions: Record<string, string> = {
  duxel: "7'7\" cube (beams + nodes + floor)",
  beam: '4"x4"x7\'7"',
  subfloor: "4'x8' panel",
  node: '6" connector',
}

export default function Palette() {
  const [open, setOpen] = useState(false)

  return (
    <div className="border-t border-sand-dark/30">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-3 flex items-center justify-between text-sand text-sm font-bold uppercase tracking-wider hover:bg-sand-dark/20 transition-colors"
      >
        <span>Components</span>
        <span className="text-xs text-sand-dark">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="p-2 flex flex-col gap-1">
          {COMPONENT_DEFS.map(def => (
            <div
              key={def.type}
              className="flex items-center gap-2 px-3 py-2 rounded text-left text-sm
                         text-sand-light/60"
            >
              <span className="text-base w-6 text-center">{def.icon}</span>
              <div className="flex flex-col">
                <span className="font-medium">{def.label}</span>
                <span className="text-xs text-sand-dark">{descriptions[def.type]}</span>
              </div>
            </div>
          ))}
          <p className="text-xs text-sand-dark px-3 mt-1">
            Individual components coming soon. Use the grid above to place duxels.
          </p>
        </div>
      )}
    </div>
  )
}
