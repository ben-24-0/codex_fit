export const GPS_RULES = {
  maximumAccuracyMeters: 35,
  preferredAccuracyMeters: 20,
  maximumSampleAgeMs: 12_000,
  maximumFutureSkewMs: 5_000,
  maximumGapMs: 15_000,
  maximumSpeedMetersPerSecond: 8,
  minimumDisplacementMeters: 3,
} as const

export const TARGET_DISTANCE_METERS = 1_609.344

export interface GpsSample {
  latitude: number
  longitude: number
  accuracy_m: number
  timestamp_ms: number
  break_before: boolean
}

export interface GpsPosition {
  latitude: number
  longitude: number
  accuracyMeters: number
  timestampMs: number
}

export interface GpsTrack {
  samples: GpsSample[]
  distanceMeters: number
  acceptedCount: number
  rejectedAccuracyCount: number
  rejectedStaleCount: number
  rejectedMovementCount: number
  longGapCount: number
  latestAccuracyMeters: number | null
}

export type GpsSampleResult = {
  track: GpsTrack
  accepted: boolean
  reason: 'accepted' | 'invalid' | 'stale' | 'accuracy' | 'jitter' | 'jump'
}

export function createGpsTrack(): GpsTrack {
  return {
    samples: [],
    distanceMeters: 0,
    acceptedCount: 0,
    rejectedAccuracyCount: 0,
    rejectedStaleCount: 0,
    rejectedMovementCount: 0,
    longGapCount: 0,
    latestAccuracyMeters: null,
  }
}

export function haversineMeters(a: Pick<GpsSample, 'latitude' | 'longitude'>, b: Pick<GpsSample, 'latitude' | 'longitude'>) {
  const radians = (degrees: number) => degrees * Math.PI / 180
  const latitudeDelta = radians(b.latitude - a.latitude)
  const longitudeDelta = radians(b.longitude - a.longitude)
  const latitudeA = radians(a.latitude)
  const latitudeB = radians(b.latitude)
  const h = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(latitudeA) * Math.cos(latitudeB) * Math.sin(longitudeDelta / 2) ** 2
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

function addSample(track: GpsTrack, sample: GpsSample, distance = 0, longGap = false): GpsTrack {
  return {
    ...track,
    samples: [...track.samples, sample],
    distanceMeters: track.distanceMeters + distance,
    acceptedCount: track.acceptedCount + 1,
    longGapCount: track.longGapCount + (longGap ? 1 : 0),
    latestAccuracyMeters: sample.accuracy_m,
  }
}

export function appendGpsSample(track: GpsTrack, position: GpsPosition, nowMs = Date.now()): GpsSampleResult {
  const { latitude, longitude, accuracyMeters, timestampMs } = position
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180 || !Number.isFinite(accuracyMeters) || accuracyMeters <= 0 || !Number.isFinite(timestampMs)) {
    return { track: { ...track, rejectedMovementCount: track.rejectedMovementCount + 1 }, accepted: false, reason: 'invalid' }
  }
  if (timestampMs - nowMs > GPS_RULES.maximumFutureSkewMs || nowMs - timestampMs > GPS_RULES.maximumSampleAgeMs) {
    return { track: { ...track, rejectedStaleCount: track.rejectedStaleCount + 1 }, accepted: false, reason: 'stale' }
  }
  if (accuracyMeters > GPS_RULES.maximumAccuracyMeters) {
    return { track: { ...track, rejectedAccuracyCount: track.rejectedAccuracyCount + 1, latestAccuracyMeters: accuracyMeters }, accepted: false, reason: 'accuracy' }
  }

  const last = track.samples.at(-1)
  const next: GpsSample = { latitude, longitude, accuracy_m: accuracyMeters, timestamp_ms: timestampMs, break_before: !last }
  if (!last) return { track: addSample(track, next), accepted: true, reason: 'accepted' }

  const elapsedMs = timestampMs - last.timestamp_ms
  if (elapsedMs <= 0) return { track: { ...track, rejectedStaleCount: track.rejectedStaleCount + 1 }, accepted: false, reason: 'stale' }
  if (elapsedMs > GPS_RULES.maximumGapMs) {
    return { track: addSample(track, { ...next, break_before: true }, 0, true), accepted: true, reason: 'accepted' }
  }

  const segmentMeters = haversineMeters(last, next)
  if (segmentMeters < GPS_RULES.minimumDisplacementMeters) {
    return { track: { ...track, rejectedMovementCount: track.rejectedMovementCount + 1, latestAccuracyMeters: accuracyMeters }, accepted: false, reason: 'jitter' }
  }
  if (segmentMeters / (elapsedMs / 1000) > GPS_RULES.maximumSpeedMetersPerSecond) {
    return { track: addSample(track, { ...next, break_before: true }, 0), accepted: false, reason: 'jump' }
  }
  return { track: addSample(track, { ...next, break_before: false }, segmentMeters), accepted: true, reason: 'accepted' }
}

export function appendGpsBreak(track: GpsTrack, position: GpsPosition, nowMs = Date.now()): GpsSampleResult {
  const last = track.samples.at(-1)
  if (last && position.timestampMs <= last.timestamp_ms) return { track, accepted: false, reason: 'stale' }
  const checked = appendGpsSample(createGpsTrack(), position, nowMs)
  if (!checked.accepted) return { ...checked, track }
  const sample = { ...checked.track.samples[0], break_before: true }
  return { track: addSample(track, sample), accepted: true, reason: 'accepted' }
}

export function gpsAccuracySummary(track: GpsTrack) {
  const accuracies = track.samples.map((sample) => sample.accuracy_m)
  if (accuracies.length === 0) return { accepted_fixes: 0, mean_m: null, max_m: null }
  return {
    accepted_fixes: accuracies.length,
    mean_m: Number((accuracies.reduce((sum, value) => sum + value, 0) / accuracies.length).toFixed(1)),
    max_m: Number(Math.max(...accuracies).toFixed(1)),
  }
}
