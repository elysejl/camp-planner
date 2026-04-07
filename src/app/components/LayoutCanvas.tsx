'use client'

import { Canvas } from '@react-three/fiber'
import { OrthographicCamera, MapControls } from '@react-three/drei'
import CampScene from './CampScene'

export default function LayoutCanvas() {
  return (
    <Canvas>
      <OrthographicCamera
        makeDefault
        position={[0, 100, 0]}
        zoom={4}
        near={0.1}
        far={1000}
      />
      <MapControls
        enableRotate={false}
        screenSpacePanning
        minZoom={1}
        maxZoom={20}
      />
      <CampScene mode="layout" />
    </Canvas>
  )
}
