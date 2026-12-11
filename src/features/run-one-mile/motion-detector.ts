export const MOTION_RULES = {
  detectorVersion: 'movement-v1',
  windowSeconds: 30,
  peakThresholdMetersPerSecondSquared: 1.0,
  stepRefractoryMs: 280,
  minimumCadenceSpm: 40,
  maximumCadenceSpm: 250,
  minimumGyroActivityDegreesPerSecond: 10,
  minimumValidWindowSeconds: 20,
} as const

export interface MotionReading {
  acceleration: { x: number | null; y: number | null; z: number | null } | null
  accelerationIncludingGravity: { x: number | null; y: number | null; z: number | null } | null
  rotationRate: { alpha: number | null; beta: number | null; gamma: number | null } | null
}

export interface CadenceWindow {
  duration_seconds: number
  step_count: number
  cadence_spm: number | null
  accelerometer_samples: number
  gyroscope_samples: number
  gyroscope_activity_ratio: number
}

export interface MotionSummary {
  detector_version: string
  step_count: number
  average_cadence_spm: number | null
  sensor_active_duration_seconds: number
  accelerometer_active_seconds: number
  gyroscope_active_seconds: number
  gyroscope_activity_ratio: number
  cadence_windows: CadenceWindow[]
}

export function hasSustainedMovement(summary: MotionSummary) {
  const usableWindows = summary.cadence_windows.filter((window) =>
    window.duration_seconds >= MOTION_RULES.minimumValidWindowSeconds
    && window.accelerometer_samples >= 50
    && window.gyroscope_samples >= 50
    && window.cadence_spm !== null
    && window.cadence_spm >= MOTION_RULES.minimumCadenceSpm
    && window.cadence_spm <= MOTION_RULES.maximumCadenceSpm
    && window.gyroscope_activity_ratio >= 0.02,
  )
  return summary.step_count >= 80
    && summary.sensor_active_duration_seconds >= 120
    && summary.accelerometer_active_seconds >= 120
    && summary.gyroscope_active_seconds >= 120
    && summary.gyroscope_activity_ratio >= 0.02
    && summary.average_cadence_spm !== null
    && usableWindows.length >= 3
}

interface MutableWindow {
  startMs: number
  endMs: number
  steps: number
  accelerometerSamples: number
  gyroscopeSamples: number
  gyroscopeActiveSamples: number
}

function finiteTriple(value: { x: number | null; y: number | null; z: number | null } | null): value is { x: number; y: number; z: number } {
  return Boolean(value && Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z))
}

function median(values: number[]) {
  if (!values.length) return null
  const ordered = [...values].sort((a, b) => a - b)
  const middle = Math.floor(ordered.length / 2)
  return Number((ordered.length % 2 ? ordered[middle] : (ordered[middle - 1] + ordered[middle]) / 2).toFixed(1))
}

export class RunMotionDetector {
  private windows: MutableWindow[] = []
  private gravity = { x: 0, y: 0, z: 0 }
  private hasGravity = false
  private abovePeak = false
  private lastStepMs = Number.NEGATIVE_INFINITY
  private sensorActiveMs = 0
  private accelActiveMs = 0
  private gyroActiveMs = 0
  private totalSteps = 0
  private totalGyroSamples = 0
  private totalGyroActiveSamples = 0
  private firstMs: number | null = null
  private lastMs: number | null = null

  add(reading: MotionReading, activeElapsedMs: number) {
    if (!Number.isFinite(activeElapsedMs) || activeElapsedMs < 0) return
    const timestamp = activeElapsedMs
    const accel = finiteTriple(reading.acceleration) ? reading.acceleration : reading.accelerationIncludingGravity
    const gyro = reading.rotationRate
    const validGyro = Boolean(gyro && Number.isFinite(gyro.alpha) && Number.isFinite(gyro.beta) && Number.isFinite(gyro.gamma))
    const validAccel = finiteTriple(accel)
    if (!validAccel && !validGyro) return

    const window = this.windowAt(timestamp)
    if (this.firstMs === null) this.firstMs = timestamp
    if (this.lastMs !== null) {
      const delta = Math.min(Math.max(timestamp - this.lastMs, 0), 1_000)
      this.sensorActiveMs += delta
      if (validAccel) this.accelActiveMs += delta
      if (validGyro) this.gyroActiveMs += delta
    }
    this.lastMs = timestamp

    if (validAccel && accel) {
      const vector = this.accelerationMagnitude(accel, finiteTriple(reading.acceleration))
      window.accelerometerSamples += 1
      if (vector >= MOTION_RULES.peakThresholdMetersPerSecondSquared && !this.abovePeak && timestamp - this.lastStepMs >= MOTION_RULES.stepRefractoryMs) {
        window.steps += 1
        this.totalSteps += 1
        this.lastStepMs = timestamp
      }
      this.abovePeak = vector >= MOTION_RULES.peakThresholdMetersPerSecondSquared
    }

    if (validGyro && gyro) {
      const magnitude = Math.hypot(gyro.alpha ?? 0, gyro.beta ?? 0, gyro.gamma ?? 0)
      window.gyroscopeSamples += 1
      this.totalGyroSamples += 1
      if (magnitude >= MOTION_RULES.minimumGyroActivityDegreesPerSecond) {
        window.gyroscopeActiveSamples += 1
        this.totalGyroActiveSamples += 1
      }
    }
  }

  private accelerationMagnitude(value: { x: number; y: number; z: number }, linear: boolean) {
    if (linear) return Math.hypot(value.x, value.y, value.z)
    if (!this.hasGravity) {
      this.gravity = { ...value }
      this.hasGravity = true
    } else {
      this.gravity.x = this.gravity.x * 0.92 + value.x * 0.08
      this.gravity.y = this.gravity.y * 0.92 + value.y * 0.08
      this.gravity.z = this.gravity.z * 0.92 + value.z * 0.08
    }
    return Math.hypot(value.x - this.gravity.x, value.y - this.gravity.y, value.z - this.gravity.z)
  }

  private windowAt(timestamp: number) {
    const index = Math.floor(timestamp / (MOTION_RULES.windowSeconds * 1000))
    while (this.windows.length <= index) {
      const startMs = this.windows.length * MOTION_RULES.windowSeconds * 1000
      this.windows.push({ startMs, endMs: startMs, steps: 0, accelerometerSamples: 0, gyroscopeSamples: 0, gyroscopeActiveSamples: 0 })
    }
    const window = this.windows[index]
    window.endMs = timestamp
    return window
  }

  summary(): MotionSummary {
    const cadenceWindows = this.windows.map((window) => {
      const durationSeconds = Math.max((window.endMs - window.startMs) / 1000, 0)
      const cadence = durationSeconds > 0 ? window.steps / durationSeconds * 60 : null
      return {
        duration_seconds: Number(durationSeconds.toFixed(1)),
        step_count: window.steps,
        cadence_spm: cadence === null ? null : Number(cadence.toFixed(1)),
        accelerometer_samples: window.accelerometerSamples,
        gyroscope_samples: window.gyroscopeSamples,
        gyroscope_activity_ratio: window.gyroscopeSamples ? Number((window.gyroscopeActiveSamples / window.gyroscopeSamples).toFixed(3)) : 0,
      }
    })
    const qualifyingCadence = cadenceWindows.filter((window) => window.duration_seconds >= MOTION_RULES.minimumValidWindowSeconds && window.accelerometer_samples >= 50 && window.gyroscope_samples >= 50 && window.cadence_spm !== null && window.cadence_spm >= MOTION_RULES.minimumCadenceSpm && window.cadence_spm <= MOTION_RULES.maximumCadenceSpm && window.gyroscope_activity_ratio >= 0.02).map((window) => window.cadence_spm as number)
    return {
      detector_version: MOTION_RULES.detectorVersion,
      step_count: this.totalSteps,
      average_cadence_spm: median(qualifyingCadence),
      sensor_active_duration_seconds: Number((this.sensorActiveMs / 1000).toFixed(1)),
      accelerometer_active_seconds: Number((this.accelActiveMs / 1000).toFixed(1)),
      gyroscope_active_seconds: Number((this.gyroActiveMs / 1000).toFixed(1)),
      gyroscope_activity_ratio: this.totalGyroSamples ? Number((this.totalGyroActiveSamples / this.totalGyroSamples).toFixed(3)) : 0,
      cadence_windows: cadenceWindows,
    }
  }
}
