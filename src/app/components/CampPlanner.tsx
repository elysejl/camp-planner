'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { ViewMode } from '@/store'
import Toolbar from './Toolbar'
import GridPlanner from './GridPlanner'

const LayoutCanvas = dynamic(() => import('./LayoutCanvas'), { ssr: false })
const PreviewCanvas = dynamic(() => import('./PreviewCanvas'), { ssr: false })

export default function CampPlanner() {
  const [mode, setMode] = useState<ViewMode>('layout')

  return (
    <div className="h-screen w-screen flex flex-col">
      <Toolbar mode={mode} onModeChange={setMode} />
      <div className="flex flex-1 overflow-hidden">
        <GridPlanner />
        <div className="flex-1 relative">
          {mode === 'layout' ? <LayoutCanvas /> : <PreviewCanvas />}
        </div>
      </div>
    </div>
  )
}
