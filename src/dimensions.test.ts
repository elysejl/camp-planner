import {
  BEAM_CROSS,
  BEAM_LENGTH,
  GRID_SPACING,
  SUBFLOOR_THICKNESS,
  NODE_PLY_THICKNESS,
} from './dimensions'

describe('Locked dimensions — DO NOT CHANGE', () => {
  test('beam cross section is 4 inches (0.333 ft)', () => {
    expect(BEAM_CROSS).toBeCloseTo(4 / 12, 10)
  })

  test('beam length is 7 feet 7 inches (7.583 ft)', () => {
    expect(BEAM_LENGTH).toBeCloseTo(7 + 7 / 12, 10)
  })

  test('grid spacing is exactly 8 feet', () => {
    expect(GRID_SPACING).toBe(8)
  })

  test('beam is shorter than grid spacing (gap for nodes)', () => {
    expect(BEAM_LENGTH).toBeLessThan(GRID_SPACING)
  })

  test('node gap is 5 inches (8ft - 7ft7in)', () => {
    const gap = GRID_SPACING - BEAM_LENGTH
    expect(gap).toBeCloseTo(5 / 12, 10)
  })

  test('subfloor thickness is 3/4 inch', () => {
    expect(SUBFLOOR_THICKNESS).toBeCloseTo(0.75 / 12, 10)
  })

  test('node plywood thickness is 3/4 inch', () => {
    expect(NODE_PLY_THICKNESS).toBeCloseTo(0.75 / 12, 10)
  })
})
