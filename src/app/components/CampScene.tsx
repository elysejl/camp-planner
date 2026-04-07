'use client'

import { useGrid, getNeighborsAt, DUXEL_SIZE, ViewMode } from '@/store'
import DuxelMesh from './DuxelMesh'

interface Props {
  mode: ViewMode
}

export default function CampScene({ mode }: Props) {
  const grid = useGrid()

  // Center the grid so (0,0) is in the middle
  const offsetX = -(grid.cols - 1) * DUXEL_SIZE / 2
  const offsetZ = -(grid.rows - 1) * DUXEL_SIZE / 2

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[30, 50, 30]} intensity={1.2} />
      <hemisphereLight args={['#ff9966', '#d4a76a', 0.3]} />

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#ebe5da" />
      </mesh>

      {/* Grid helper */}
      <gridHelper args={[100, 100, '#c4b89a', '#c4b89a22']} position={[0, 0, 0]} />

      {/* Duxels from grid */}
      {grid.cells.map((row, ri) =>
        row.map((cell, ci) => {
          if (cell === 0) return null

          const x = offsetX + ci * DUXEL_SIZE
          const z = offsetZ + ri * DUXEL_SIZE

          return (
            <group key={`${ri}-${ci}`}>
              {/* Ground floor */}
              <group position={[x, DUXEL_SIZE / 2, z]}>
                <DuxelMesh neighbors={getNeighborsAt(ri, ci, 0)} />
              </group>

              {/* 2nd floor (state 2 = with subfloor, state 3 = open/no subfloor) */}
              {cell >= 2 && (
                <group position={[x, DUXEL_SIZE / 2 + DUXEL_SIZE, z]}>
                  <DuxelMesh
                    neighbors={getNeighborsAt(ri, ci, 1)}
                    isSecondFloor={cell === 2}
                  />
                </group>
              )}
            </group>
          )
        })
      )}
    </>
  )
}
