'use client'

import { Canvas } from '@react-three/fiber'
import { PerspectiveCamera, OrbitControls } from '@react-three/drei'
import CampScene from './CampScene'

export default function PreviewCanvas() {
  return (
    <Canvas shadows>
      <PerspectiveCamera
        makeDefault
        position={[80, 60, 80]}
        fov={60}
      />
      <OrbitControls
        target={[0, 0, 0]}
        maxPolarAngle={Math.PI / 2.1}
        minDistance={10}
        maxDistance={300}
      />
      {/* Soft sky blue */}
      <color attach="background" args={['#cfecf7']} />
      <fog attach="fog" args={['#cfecf7', 150, 350]} />
      <CampScene mode="3d" />
    </Canvas>
  )
}
