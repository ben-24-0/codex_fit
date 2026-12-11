import { describe, expect, it } from 'vitest'
import { appendGpsSample, createGpsTrack, GPS_RULES, haversineMeters } from './gps-distance'

const origin = { latitude: 10, longitude: 76, accuracyMeters: 5, timestampMs: 1_000_000 }

describe('GPS distance processing', () => {
  it('calculates geodesic distance in metres', () => {
    expect(haversineMeters({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 })).toBeCloseTo(111_195, -2)
  })

  it('uses the first fix only as a baseline', () => {
    const { track } = appendGpsSample(createGpsTrack(), origin, origin.timestampMs)
    expect(track.distanceMeters).toBe(0)
    expect(track.samples[0].break_before).toBe(true)
  })

  it('rejects invalid coordinates, stale fixes, and poor accuracy', () => {
    const track = createGpsTrack()
    expect(appendGpsSample(track, { ...origin, latitude: 91 }, origin.timestampMs).reason).toBe('invalid')
    expect(appendGpsSample(track, { ...origin, accuracyMeters: GPS_RULES.maximumAccuracyMeters + 1 }, origin.timestampMs).reason).toBe('accuracy')
    expect(appendGpsSample(track, origin, origin.timestampMs + GPS_RULES.maximumSampleAgeMs + 1).reason).toBe('stale')
  })

  it('does not accumulate stationary GPS jitter', () => {
    let track = createGpsTrack()
    const first = appendGpsSample(track, origin, origin.timestampMs)
    track = first.track
    for (let index = 1; index <= 10; index += 1) {
      track = appendGpsSample(track, { ...origin, longitude: origin.longitude + index * 0.000001 }, origin.timestampMs + index * 1_000).track
    }
    expect(track.distanceMeters).toBe(0)
  })

  it('breaks implausible jumps and long gaps instead of bridging them', () => {
    const first = appendGpsSample(createGpsTrack(), origin, origin.timestampMs).track
    const jump = appendGpsSample(first, { ...origin, latitude: origin.latitude + 0.01, timestampMs: origin.timestampMs + 1_000 }, origin.timestampMs + 1_000)
    expect(jump.reason).toBe('jump')
    expect(jump.track.distanceMeters).toBe(0)
    const gap = appendGpsSample(first, { ...origin, latitude: origin.latitude + 0.001, timestampMs: origin.timestampMs + GPS_RULES.maximumGapMs + 1 }, origin.timestampMs + GPS_RULES.maximumGapMs + 1)
    expect(gap.track.distanceMeters).toBe(0)
    expect(gap.track.longGapCount).toBe(1)
    expect(gap.track.samples.at(-1)?.break_before).toBe(true)
  })
})
