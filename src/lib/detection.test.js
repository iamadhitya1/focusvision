import { describe, it, expect } from 'vitest'
import { classifyPredictions } from './detection'

describe('classifyPredictions', () => {
  it('detects a confident phone prediction', () => {
    const result = classifyPredictions([{ class: 'cell phone', score: 0.6 }])
    expect(result.hasPhone).toBe(true)
  })

  it('ignores a low-confidence phone prediction below threshold', () => {
    const result = classifyPredictions([{ class: 'cell phone', score: 0.3 }])
    expect(result.hasPhone).toBe(false)
  })

  it('detects food items from the food class set', () => {
    const result = classifyPredictions([{ class: 'pizza', score: 0.8 }])
    expect(result.hasFood).toBe(true)
  })

  it('detects a TV in frame', () => {
    const result = classifyPredictions([{ class: 'tv', score: 0.9 }])
    expect(result.hasTV).toBe(true)
  })

  it('does not flag unrelated objects as distractions', () => {
    const result = classifyPredictions([{ class: 'chair', score: 0.9 }])
    expect(result).toEqual({ hasPhone: false, hasFood: false, hasTV: false, personCount: 0 })
  })

  it('counts only confident person detections', () => {
    const result = classifyPredictions([
      { class: 'person', score: 0.9 },
      { class: 'person', score: 0.3 }, // below 0.5 threshold, not counted
      { class: 'person', score: 0.7 },
    ])
    expect(result.personCount).toBe(2)
  })

  it('handles multiple simultaneous distractions', () => {
    const result = classifyPredictions([
      { class: 'cell phone', score: 0.9 },
      { class: 'donut', score: 0.6 },
      { class: 'person', score: 0.9 },
      { class: 'person', score: 0.8 },
    ])
    expect(result).toEqual({ hasPhone: true, hasFood: true, hasTV: false, personCount: 2 })
  })

  it('handles an empty prediction list (empty seat)', () => {
    expect(classifyPredictions([])).toEqual({ hasPhone: false, hasFood: false, hasTV: false, personCount: 0 })
  })
})
