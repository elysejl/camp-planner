'use client'

import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

// Scale factor: SketchUp exports in inches, our scene is in feet
const INCH_TO_FEET = 1 / 12

export function useSketchUpParts() {
  const { scene } = useGLTF('/bm2025.glb')

  const parts = useMemo(() => {
    const result = {
      node: null as THREE.Object3D | null,
      beam: null as THREE.Object3D | null,
      subfloor: null as THREE.Object3D | null,
    }

    scene.traverse((child) => {
      if (child.name === 'Node' && !result.node) {
        result.node = child.clone(true)
      }
      if (child.name === '4x4 7\'7" Lumber' && !result.beam) {
        result.beam = child.clone(true)
      }
      if (child.name === 'Subfloor' && !result.subfloor) {
        result.subfloor = child.clone(true)
      }
    })

    // Reset transforms on clones so they're at origin
    for (const part of Object.values(result)) {
      if (part) {
        part.position.set(0, 0, 0)
        part.rotation.set(0, 0, 0)
        part.scale.set(INCH_TO_FEET, INCH_TO_FEET, INCH_TO_FEET)
      }
    }

    return result
  }, [scene])

  return parts
}

// Provider component to preload
export default function SketchUpModel() {
  return null // Just used for preloading
}

useGLTF.preload('/bm2025.glb')
