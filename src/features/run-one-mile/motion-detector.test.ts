import { describe, expect, it } from 'vitest'
import { RunMotionDetector } from './motion-detector'

describe('run motion detector', () => {
  it('counts step-like acceleration with a refractory interval and estimates cadence', () => {
    const detector = new RunMotionDetector()
    for (let index = 0; index < 31 * 60; index += 1) {
      const elapsedMs = index * 1_000 / 30
      const pulse = Math.sin(index / 30 * Math.PI * 2 * 2) > 0.88 ? 2.2 : 0.1
      detector.add({ acceleration: { x: pulse, y: 0, z: 0 }, accelerationIncludingGravity: null, rotationRate: { alpha: 18, beta: 0, gamma: 0 } }, elapsedMs)
    }
    const summary = detector.summary()
    expect(summary.step_count).toBeGreaterThan(30)
    expect(summary.average_cadence_spm).not.toBeNull()
    expect(summary.gyroscope_activity_ratio).toBeGreaterThan(0)
  })

  it('does not infer steps from stationary motion or missing sensors', () => {
    const detector = new RunMotionDetector()
    for (let index = 0; index < 31 * 30; index += 1) {
      detector.add({ acceleration: null, accelerationIncludingGravity: { x: 0, y: 0, z: 9.81 }, rotationRate: { alpha: 0.1, beta: -0.1, gamma: 0.2 } }, index * 1_000 / 30)
    }
    expect(detector.summary().step_count).toBe(0)
    expect(detector.summary().average_cadence_spm).toBeNull()
  })

  it('does not count one short oscillation multiple times', () => {
    const detector = new RunMotionDetector()
    for (let index = 0; index < 24; index += 1) {
      const pulse = index < 8 || index >= 10 && index < 18 ? 2 : 0
      detector.add({ acceleration: { x: pulse, y: 0, z: 0 }, accelerationIncludingGravity: null, rotationRate: { alpha: 15, beta: 0, gamma: 0 } }, index * 10)
    }
    expect(detector.summary().step_count).toBe(1)
  })
})
