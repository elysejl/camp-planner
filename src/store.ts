'use client'

import { useSyncExternalStore } from 'react'

import { GRID_SPACING as _GRID_SPACING } from '@/dimensions'

const STORAGE_KEY = 'camp-layout'

// Each cell: 0 = empty, 1 = ground floor, 2 = ground + 2nd floor, 3 = 2nd floor no subfloor (open)
export type CellState = 0 | 1 | 2 | 3

export interface CampGrid {
  name: string
  cols: number
  rows: number
  cells: CellState[][] // [row][col]
}

const DEFAULT_SIZE = 7

function createEmptyGrid(rows: number, cols: number): CellState[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(0))
}

const defaultGrid: CampGrid = {
  name: 'Wonderfuck 2025',
  cols: DEFAULT_SIZE,
  rows: DEFAULT_SIZE,
  cells: createEmptyGrid(DEFAULT_SIZE, DEFAULT_SIZE),
}

let grid: CampGrid = defaultGrid
let listeners = new Set<() => void>()

function notify() {
  listeners.forEach(l => l())
}

function loadFromStorage(): CampGrid {
  if (typeof window === 'undefined') return defaultGrid
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      // Validate it has the grid format
      if (parsed.cells && Array.isArray(parsed.cells)) return parsed
    }
  } catch {}
  return defaultGrid
}

function saveToStorage() {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(grid))
}

if (typeof window !== 'undefined') {
  grid = loadFromStorage()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useGrid() {
  return useSyncExternalStore(subscribe, () => grid, () => defaultGrid)
}

export function cycleCell(row: number, col: number) {
  const current = grid.cells[row][col]
  const next: CellState = current === 0 ? 1 : current === 1 ? 2 : current === 2 ? 3 : 0
  const newCells = grid.cells.map((r, ri) =>
    r.map((c, ci) => (ri === row && ci === col ? next : c))
  )
  grid = { ...grid, cells: newCells }
  saveToStorage()
  notify()
}

export function setCell(row: number, col: number, state: CellState) {
  if (grid.cells[row][col] === state) return
  const newCells = grid.cells.map((r, ri) =>
    r.map((c, ci) => (ri === row && ci === col ? state : c))
  )
  grid = { ...grid, cells: newCells }
  saveToStorage()
  notify()
}

export function clearGrid() {
  grid = { ...grid, cells: createEmptyGrid(grid.rows, grid.cols) }
  saveToStorage()
  notify()
}

export function exportGrid(): string {
  return JSON.stringify(grid, null, 2)
}

export function importGrid(json: string) {
  try {
    grid = JSON.parse(json) as CampGrid
    saveToStorage()
    notify()
  } catch (e) {
    console.error('Failed to import:', e)
  }
}

// Neighbor detection for 3D rendering
export interface Neighbors {
  px: boolean
  nx: boolean
  py: boolean
  ny: boolean
  pz: boolean
  nz: boolean
}

export function getNeighborsAt(row: number, col: number, floor: number): Neighbors {
  const cells = grid.cells
  const has = (r: number, c: number, minFloor: number) => {
    if (r < 0 || r >= grid.rows || c < 0 || c >= grid.cols) return false
    return cells[r][c] >= minFloor
  }

  // floor 0 = ground, floor 1 = 2nd story
  // States 2 and 3 both have a 2nd story
  const floorNeeded = floor + 1 // cell state needed (1 for ground, 2+ for 2nd)

  return {
    px: has(row, col + 1, floorNeeded),
    nx: has(row, col - 1, floorNeeded),
    py: floor === 0 && cells[row][col] >= 2,
    ny: floor === 1,
    pz: has(row + 1, col, floorNeeded),
    nz: has(row - 1, col, floorNeeded),
  }
}

export const GRID_SPACING = _GRID_SPACING
export const DUXEL_SIZE = GRID_SPACING

// View mode
export type ViewMode = 'layout' | '3d'
