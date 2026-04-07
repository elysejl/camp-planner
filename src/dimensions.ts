// ============================================================
// LOCKED DIMENSIONS — DO NOT CHANGE
// These are real-world measurements for the Wonderfuck 2025
// duxel system. Any change will break the physical build.
// Run `npm test` to verify these values are unchanged.
// ============================================================

// Beam: 4x4 lumber, 7'7" long
export const BEAM_CROSS = 4 / 12           // 4 inches → 0.333... ft
export const BEAM_LENGTH = 7 + 7 / 12      // 7'7" → 7.583... ft

// Grid: 8 ft between duxel centers (standard construction grid)
// The 5" gap (8' - 7'7") at each end is where the node sits
export const GRID_SPACING = 8              // 8 ft

// Subfloor: 3/4" thick plywood
export const SUBFLOOR_THICKNESS = 0.75 / 12 // 0.75 inches → 0.0625 ft

// Node: plywood connector in the gap between beam ends
export const NODE_PLY_THICKNESS = 0.75 / 12 // 3/4" plywood plates
