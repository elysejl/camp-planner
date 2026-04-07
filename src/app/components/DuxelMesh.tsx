'use client'

import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { Neighbors } from '@/store'
import { BEAM_CROSS, BEAM_LENGTH, SUBFLOOR_THICKNESS, NODE_PLY_THICKNESS, GRID_SPACING } from '@/dimensions'

const COLOR = '#d4ba9a'
const NODE_COLOR = '#c8ad8c'
const FLOOR_COLOR = '#d4ba9a'

// GLB parts are in meters, scene is in feet. 1 meter = 3.28084 feet.
const M_TO_FT = 3.28084

// Node: 6 plywood sheets (2 per axis) with beam-width gap between each pair
const PLY = NODE_PLY_THICKNESS
const HALF_GAP = BEAM_CROSS / 2

// ── Fallback box components ───────────────────────────────────────

function FallbackBeam({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={[BEAM_CROSS, BEAM_CROSS, BEAM_LENGTH]} />
      <meshStandardMaterial color={COLOR} roughness={0.8} />
    </mesh>
  )
}

function FallbackNode({ position }: { position: [number, number, number] }) {
  const off = HALF_GAP + PLY / 2
  return (
    <group position={position}>
      <mesh position={[off, 0, 0]} castShadow>
        <boxGeometry args={[PLY, BEAM_CROSS, BEAM_CROSS]} />
        <meshStandardMaterial color={NODE_COLOR} roughness={0.7} />
      </mesh>
      <mesh position={[-off, 0, 0]} castShadow>
        <boxGeometry args={[PLY, BEAM_CROSS, BEAM_CROSS]} />
        <meshStandardMaterial color={NODE_COLOR} roughness={0.7} />
      </mesh>
      <mesh position={[0, off, 0]} castShadow>
        <boxGeometry args={[BEAM_CROSS, PLY, BEAM_CROSS]} />
        <meshStandardMaterial color={NODE_COLOR} roughness={0.7} />
      </mesh>
      <mesh position={[0, -off, 0]} castShadow>
        <boxGeometry args={[BEAM_CROSS, PLY, BEAM_CROSS]} />
        <meshStandardMaterial color={NODE_COLOR} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, off]} castShadow>
        <boxGeometry args={[BEAM_CROSS, BEAM_CROSS, PLY]} />
        <meshStandardMaterial color={NODE_COLOR} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, -off]} castShadow>
        <boxGeometry args={[BEAM_CROSS, BEAM_CROSS, PLY]} />
        <meshStandardMaterial color={NODE_COLOR} roughness={0.7} />
      </mesh>
    </group>
  )
}

// ── GLB-based components ──────────────────────────────────────────

function usePartGeometries() {
  const beamGltf = useGLTF('/part-beam.glb')
  const nodeGltf = useGLTF('/part-node.glb')
  const subfloorGltf = useGLTF('/part-subfloor.glb')

  return useMemo(() => {
    const result: {
      beamGeo: THREE.BufferGeometry | null
      nodeGeos: THREE.BufferGeometry[]
      subfloorGeo: THREE.BufferGeometry | null
    } = { beamGeo: null, nodeGeos: [], subfloorGeo: null }

    // Extract beam geometry
    beamGltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && !result.beamGeo) {
        result.beamGeo = (child as THREE.Mesh).geometry
      }
    })

    // Extract node geometries (6 plywood sheets)
    nodeGltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        result.nodeGeos.push((child as THREE.Mesh).geometry)
      }
    })

    // Extract subfloor geometry
    subfloorGltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && !result.subfloorGeo) {
        result.subfloorGeo = (child as THREE.Mesh).geometry
      }
    })

    return result
  }, [beamGltf, nodeGltf, subfloorGltf])
}

function GLBBeam({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  const { beamGeo } = usePartGeometries()

  if (!beamGeo) return <FallbackBeam position={position} rotation={rotation} />

  // GLB beam long axis is Y. Scene default beam is along Z.
  // Base rotation: PI/2 around X rotates Y-up -> Z-forward.
  // Then apply the edge rotation on top.
  const euler = useMemo(() => {
    const baseRot = new THREE.Euler(Math.PI / 2, 0, 0)
    const baseQuat = new THREE.Quaternion().setFromEuler(baseRot)
    const edgeQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation))
    edgeQuat.multiply(baseQuat)
    return new THREE.Euler().setFromQuaternion(edgeQuat)
  }, [rotation])

  return (
    <mesh
      position={position}
      rotation={euler}
      scale={[M_TO_FT, M_TO_FT, M_TO_FT]}
      geometry={beamGeo}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={COLOR} roughness={0.8} />
    </mesh>
  )
}

function GLBNode({ position }: { position: [number, number, number] }) {
  const { nodeGeos } = usePartGeometries()

  if (nodeGeos.length === 0) return <FallbackNode position={position} />

  return (
    <group position={position} scale={[M_TO_FT, M_TO_FT, M_TO_FT]}>
      {nodeGeos.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow receiveShadow>
          <meshStandardMaterial color={NODE_COLOR} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

// Subfloor GLB is 2.4384 x 1.2192 m (8 x 4 ft at M_TO_FT scale).
// The full bottom face is GRID_SPACING x GRID_SPACING = 8 x 8 ft.
// GLB subfloor X=8ft, Y=4ft (half-width). We need to scale Y by 2
// to fill the full 8x8 face.
// GLB subfloor Z-axis is thickness (0.0191m).
// In scene: bottom face is XZ plane at y=-g, thickness along Y.
// So we rotate the subfloor to lay flat: swap Z (thickness) to Y.
// GLB orientation: X=long, Y=medium, Z=thin.
// Scene needs: X=long, Z=medium, Y=thin.
// Rotation: -PI/2 around X to map Y->Z and Z->-Y.

function GLBSubfloor({ position }: { position: [number, number, number] }) {
  const { subfloorGeo } = usePartGeometries()

  if (!subfloorGeo) {
    return (
      <mesh position={position} castShadow receiveShadow>
        <boxGeometry args={[GRID_SPACING, SUBFLOOR_THICKNESS, GRID_SPACING]} />
        <meshStandardMaterial color={FLOOR_COLOR} roughness={0.7} />
      </mesh>
    )
  }

  // GLB subfloor: X=2.4384m(8ft), Y=1.2192m(4ft), Z=0.0191m(thin)
  // Scene bottom face: X-axis, Z-axis plane, Y=thickness
  // Rotate -PI/2 around X: Y->Z, Z->-Y
  // Then scale: M_TO_FT on X and Z, and scale Y by 2 to go from 4ft to 8ft
  return (
    <mesh
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[M_TO_FT, M_TO_FT * 2, M_TO_FT]}
      geometry={subfloorGeo}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={FLOOR_COLOR} roughness={0.7} />
    </mesh>
  )
}

// ── Main component ────────────────────────────────────────────────

interface Props {
  neighbors?: Neighbors
  isSecondFloor?: boolean
}

export default function DuxelMesh({ neighbors, isSecondFloor }: Props) {
  const n = neighbors || { px: false, nx: false, py: false, ny: false, pz: false, nz: false }
  const g = GRID_SPACING / 2 // corner offset = 4 ft

  const edges: { pos: [number, number, number]; rot: [number, number, number]; faces: [keyof Neighbors, keyof Neighbors] }[] = [
    // Bottom edges (y = -g)
    { pos: [0, -g, -g], rot: [0, Math.PI / 2, 0], faces: ['ny', 'nz'] },
    { pos: [0, -g, g],  rot: [0, Math.PI / 2, 0], faces: ['ny', 'pz'] },
    { pos: [-g, -g, 0], rot: [0, 0, 0],           faces: ['ny', 'nx'] },
    { pos: [g, -g, 0],  rot: [0, 0, 0],           faces: ['ny', 'px'] },
    // Top edges (y = +g)
    { pos: [0, g, -g], rot: [0, Math.PI / 2, 0], faces: ['py', 'nz'] },
    { pos: [0, g, g],  rot: [0, Math.PI / 2, 0], faces: ['py', 'pz'] },
    { pos: [-g, g, 0], rot: [0, 0, 0],           faces: ['py', 'nx'] },
    { pos: [g, g, 0],  rot: [0, 0, 0],           faces: ['py', 'px'] },
    // Vertical edges
    { pos: [-g, 0, -g], rot: [Math.PI / 2, 0, 0], faces: ['nx', 'nz'] },
    { pos: [g, 0, -g],  rot: [Math.PI / 2, 0, 0], faces: ['px', 'nz'] },
    { pos: [g, 0, g],   rot: [Math.PI / 2, 0, 0], faces: ['px', 'pz'] },
    { pos: [-g, 0, g],  rot: [Math.PI / 2, 0, 0], faces: ['nx', 'pz'] },
  ]

  const cornerSigns: [number, number, number][] = [
    [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1],
    [-1, 1, -1],  [1, 1, -1],  [1, 1, 1],  [-1, 1, 1],
  ]

  function shouldSkipEdge(faces: [keyof Neighbors, keyof Neighbors]): boolean {
    return n[faces[0]] && n[faces[1]]
  }

  function shouldSkipCorner(sx: number, sy: number, sz: number): boolean {
    const fx: keyof Neighbors = sx > 0 ? 'px' : 'nx'
    const fy: keyof Neighbors = sy > 0 ? 'py' : 'ny'
    const fz: keyof Neighbors = sz > 0 ? 'pz' : 'nz'
    return n[fx] && n[fy] && n[fz]
  }

  return (
    <group>
      {edges.map((edge, i) =>
        shouldSkipEdge(edge.faces) ? null : (
          <GLBBeam key={`beam-${i}`} position={edge.pos} rotation={edge.rot} />
        )
      )}

      {cornerSigns.map(([sx, sy, sz], i) =>
        shouldSkipCorner(sx, sy, sz) ? null : (
          <GLBNode key={`node-${i}`} position={[sx * g, sy * g, sz * g]} />
        )
      )}

      {(!n.ny || isSecondFloor) && (
        <GLBSubfloor position={[0, -g, 0]} />
      )}
    </group>
  )
}

// Preload all GLB parts
useGLTF.preload('/part-beam.glb')
useGLTF.preload('/part-node.glb')
useGLTF.preload('/part-subfloor.glb')
