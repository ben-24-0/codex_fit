import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Check, MapPin, Pause, Play, ShieldCheck, Trash2 } from 'lucide-react'
import { Badge, Button, PageIntro } from '../components'
import { AuthPanel } from '../components/AuthPanel'
import { useAuth } from '../lib/auth'
import { supabaseConfigured } from '../lib/supabase'
import { appendGpsBreak, appendGpsSample, createGpsTrack, GPS_RULES, TARGET_DISTANCE_METERS, type GpsPosition, type GpsTrack } from '../features/run-one-mile/gps-distance'
import { RunTrackMap } from '../features/run-one-mile/RunTrackMap'
import { hasSustainedMovement, RunMotionDetector, type MotionReading, type MotionSummary } from '../features/run-one-mile/motion-detector'
import { completeRun, discardRun, getOpenRun, getRunHistory, pauseRun, resumeRun, startRun } from '../features/run-one-mile/run-api'
import type { RunSession } from '../features/run-one-mile/types'

type Flow = 'ready' | 'blocked' | 'checking_permissions' | 'calibrating' | 'running' | 'ready_to_finish' | 'paused' | 'gps_interrupted' | 'pause_error' | 'recovery' | 'submitting' | 'submit_error' | 'completed' | 'rejected' | 'discarded'
type SensorAvailability = { accelerometer: boolean; gyroscope: boolean }
type GpsQuality = 'acquiring' | 'good' | 'weak' | 'interrupted'
type WakeLockProvider = { request: (type: 'screen') => Promise<{ release: () => Promise<void>; addEventListener: (name: 'release', listener: () => void) => void }> }

function motionPermissionFromTap() {
  if (!window.isSecureContext) throw new Error('Location and motion sensors require HTTPS. Open the secure production URL and retry.')
  if (!('DeviceMotionEvent' in window)) throw new Error('This browser does not support device motion sensors. Try an HTTPS page in a supported mobile browser.')
  const constructor = window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }
  if (!constructor.requestPermission) return Promise.resolve('granted')
  return constructor.requestPermission()
}

function finiteVector(value: { x: number | null; y: number | null; z: number | null } | null) {
  return Boolean(value && Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z))
}

function motionReading(event: DeviceMotionEvent): MotionReading {
  return {
    acceleration: event.acceleration ? { x: event.acceleration.x, y: event.acceleration.y, z: event.acceleration.z } : null,
    accelerationIncludingGravity: event.accelerationIncludingGravity ? { x: event.accelerationIncludingGravity.x, y: event.accelerationIncludingGravity.y, z: event.accelerationIncludingGravity.z } : null,
    rotationRate: event.rotationRate ? { alpha: event.rotationRate.alpha, beta: event.rotationRate.beta, gamma: event.rotationRate.gamma } : null,
  }
}

function elapsedLabel(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor(totalSeconds % 3600 / 60)
  const seconds = Math.floor(totalSeconds % 60)
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}` : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function paceLabel(distanceMeters: number, elapsedSeconds: number) {
  const secondsPerMile = elapsedSeconds / (distanceMeters / TARGET_DISTANCE_METERS)
  return `${Math.floor(secondsPerMile / 60)}:${String(Math.floor(secondsPerMile % 60)).padStart(2, '0')} / mi`
}

function positionFromBrowser(position: GeolocationPosition): GpsPosition {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracyMeters: position.coords.accuracy,
    timestampMs: position.timestamp,
  }
}

export function RunOneMilePage() {
  const { user, loading: authLoading } = useAuth()
  const userRef = useRef(user)
  const [flow, setFlow] = useState<Flow>('ready')
  const flowRef = useRef<Flow>('ready')
  const [session, setSession] = useState<RunSession | null>(null)
  const sessionRef = useRef<RunSession | null>(null)
  const [gpsTrack, setGpsTrack] = useState<GpsTrack>(createGpsTrack)
  const gpsTrackRef = useRef<GpsTrack>(createGpsTrack())
  const [motionSummary, setMotionSummary] = useState<MotionSummary>(() => new RunMotionDetector().summary())
  const detectorRef = useRef(new RunMotionDetector())
  const [sensorAvailability, setSensorAvailability] = useState<SensorAvailability>({ accelerometer: false, gyroscope: false })
  const [gpsQuality, setGpsQuality] = useState<GpsQuality>('acquiring')
  const [wakeStatus, setWakeStatus] = useState('Not active')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [loadingRun, setLoadingRun] = useState(true)
  const activeBaseSecondsRef = useRef(0)
  const activeSinceMsRef = useRef<number | null>(null)
  const trackingRef = useRef(false)
  const watchIdRef = useRef<number | null>(null)
  const motionHandlerRef = useRef<((event: DeviceMotionEvent) => void) | null>(null)
  const wakeLockRef = useRef<Awaited<ReturnType<WakeLockProvider['request']>> | null>(null)
  const lastGoodGpsMsRef = useRef<number | null>(null)
  const lastAccelMsRef = useRef<number | null>(null)
  const lastGyroMsRef = useRef<number | null>(null)
  const forceGpsBreakRef = useRef(false)
  const calibrationRejectRef = useRef<((reason: Error) => void) | null>(null)
  const mountedRef = useRef(true)
  const sensorSeenRef = useRef<SensorAvailability>({ accelerometer: false, gyroscope: false })

  const setFlowState = useCallback((next: Flow) => { flowRef.current = next; setFlow(next) }, [])
  const saveSession = useCallback((next: RunSession | null) => { sessionRef.current = next; setSession(next) }, [])
  const activeElapsedMs = useCallback(() => (activeBaseSecondsRef.current * 1000) + (activeSinceMsRef.current === null ? 0 : Math.max(0, Date.now() - activeSinceMsRef.current)), [])

  const stopSensors = useCallback(() => {
    trackingRef.current = false
    if (watchIdRef.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchIdRef.current)
    watchIdRef.current = null
    if (motionHandlerRef.current) window.removeEventListener('devicemotion', motionHandlerRef.current)
    motionHandlerRef.current = null
    const rejectCalibration = calibrationRejectRef.current
    calibrationRejectRef.current = null
    if (rejectCalibration) rejectCalibration(new Error('Sensor setup was canceled. You can retry when ready.'))
    const lock = wakeLockRef.current
    wakeLockRef.current = null
    if (lock) void lock.release().catch(() => undefined)
    setWakeStatus('Inactive while paused')
  }, [])

  const requestWakeLock = useCallback(async () => {
    const provider = (navigator as Navigator & { wakeLock?: WakeLockProvider }).wakeLock
    if (!provider) { setWakeStatus('Unavailable · keep the screen awake'); return }
    try {
      const lock = await provider.request('screen')
      wakeLockRef.current = lock
      setWakeStatus('Active while this page stays visible')
      lock.addEventListener('release', () => {
        if (wakeLockRef.current === lock) {
          wakeLockRef.current = null
          setWakeStatus('Released · keep the screen awake')
        }
      })
    } catch {
      setWakeStatus('Unavailable · keep the screen awake')
    }
  }, [])

  useEffect(() => {
    if (!user || !supabaseConfigured) { setLoadingRun(false); return }
    let active = true
    setLoadingRun(true)
    void getOpenRun().then((openRun) => {
      if (!active) return
      if (openRun) {
        saveSession(openRun)
        activeBaseSecondsRef.current = openRun.active_duration_seconds
        setFlowState('recovery')
      }
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Could not load your saved run state.')
    }).finally(() => { if (active) setLoadingRun(false) })
    return () => { active = false }
  }, [user, saveSession, setFlowState])

  useEffect(() => {
    userRef.current = user
    if (user) return
    if (flowRef.current === 'checking_permissions' || flowRef.current === 'calibrating') {
      stopSensors()
      setFlowState('ready')
      setError('You signed out before the run session started.')
      return
    }
    if (sessionRef.current && (flowRef.current === 'running' || flowRef.current === 'ready_to_finish')) {
      void interruptRun('You signed out during the run, so sensor collection stopped and the server session was paused.')
    }
  }, [user, stopSensors, setFlowState])

  useEffect(() => {
    if (flow !== 'running' && flow !== 'ready_to_finish') return
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor(activeElapsedMs() / 1000))
      setMotionSummary(detectorRef.current.summary())
      const now = Date.now()
      if (lastGoodGpsMsRef.current !== null && now - lastGoodGpsMsRef.current > GPS_RULES.maximumGapMs) {
        setGpsQuality('interrupted')
        void interruptRun('GPS signal interrupted. The run was paused so the route will not bridge the missing section.')
      } else if (lastAccelMsRef.current === null || now - lastAccelMsRef.current > 8_000 || lastGyroMsRef.current === null || now - lastGyroMsRef.current > 8_000) {
        const available = { accelerometer: lastAccelMsRef.current !== null && now - lastAccelMsRef.current <= 8_000, gyroscope: lastGyroMsRef.current !== null && now - lastGyroMsRef.current <= 8_000 }
        sensorSeenRef.current = available
        setSensorAvailability(available)
        void interruptRun('Accelerometer or gyroscope readings stopped. The run was paused; keep the phone position consistent and resume after both sensors recover.')
      }
    }, 1_000)
    return () => window.clearInterval(timer)
  }, [flow, activeElapsedMs])

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden' && (flowRef.current === 'running' || flowRef.current === 'ready_to_finish')) {
        void interruptRun('The page went to the background, so the run was paused. Keep this page visible while tracking.')
      } else if (document.visibilityState === 'visible' && (flowRef.current === 'running' || flowRef.current === 'ready_to_finish')) {
        void requestWakeLock()
      }
    }
    const onOffline = () => setNotice('You are offline. This run cannot be completed or saved until the connection returns.')
    const onOnline = () => setNotice('Connection restored. Keep the page open and retry saving if needed.')
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [requestWakeLock])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      const activeSession = sessionRef.current
      const wasActive = flowRef.current === 'running' || flowRef.current === 'ready_to_finish'
      stopSensors()
      if (activeSession && wasActive) void pauseRun(activeSession.id).catch(() => undefined)
    }
  }, [stopSensors])

  async function calibrate() {
    if (!navigator.geolocation) throw new Error('This browser does not provide GPS location. Try a mobile browser with location access.')
    sensorSeenRef.current = { accelerometer: false, gyroscope: false }
    setSensorAvailability(sensorSeenRef.current)
    let resolved = false
    let fix: GpsPosition | null = null
    return new Promise<GpsPosition>((resolve, reject) => {
      const fail = (reason: Error) => {
        if (resolved) return
        resolved = true
        window.clearTimeout(timeout)
        calibrationRejectRef.current = null
        reject(reason)
      }
      calibrationRejectRef.current = fail
      const finishIfReady = () => {
        if (!resolved && fix && sensorSeenRef.current.accelerometer && sensorSeenRef.current.gyroscope) {
          resolved = true
          window.clearTimeout(timeout)
          calibrationRejectRef.current = null
          resolve(fix)
        }
      }
      const handler = (event: DeviceMotionEvent) => {
        const reading = motionReading(event)
        const accelerationAvailable = finiteVector(reading.acceleration) || finiteVector(reading.accelerationIncludingGravity)
        const gyro = reading.rotationRate
        const gyroAvailable = Boolean(gyro && Number.isFinite(gyro.alpha) && Number.isFinite(gyro.beta) && Number.isFinite(gyro.gamma))
        const next = { accelerometer: sensorSeenRef.current.accelerometer || accelerationAvailable, gyroscope: sensorSeenRef.current.gyroscope || gyroAvailable }
        if (next.accelerometer !== sensorSeenRef.current.accelerometer || next.gyroscope !== sensorSeenRef.current.gyroscope) {
          sensorSeenRef.current = next
          setSensorAvailability(next)
        }
        if (trackingRef.current) {
          detectorRef.current.add(reading, activeElapsedMs())
          const now = Date.now()
          const accelerationAvailable = finiteVector(reading.acceleration) || finiteVector(reading.accelerationIncludingGravity)
          const gyro = reading.rotationRate
          const gyroAvailable = Boolean(gyro && Number.isFinite(gyro.alpha) && Number.isFinite(gyro.beta) && Number.isFinite(gyro.gamma))
          if (accelerationAvailable) lastAccelMsRef.current = now
          if (gyroAvailable) lastGyroMsRef.current = now
          const availability = { accelerometer: lastAccelMsRef.current !== null && now - lastAccelMsRef.current <= 8_000, gyroscope: lastGyroMsRef.current !== null && now - lastGyroMsRef.current <= 8_000 }
          if (availability.accelerometer !== sensorSeenRef.current.accelerometer || availability.gyroscope !== sensorSeenRef.current.gyroscope) {
            sensorSeenRef.current = availability
            setSensorAvailability(availability)
          }
        }
        finishIfReady()
      }
      motionHandlerRef.current = handler
      window.addEventListener('devicemotion', handler, { passive: true })
      watchIdRef.current = navigator.geolocation.watchPosition((position) => {
        const candidate = positionFromBrowser(position)
        if (candidate.accuracyMeters <= GPS_RULES.maximumAccuracyMeters) {
          fix = candidate
          setGpsQuality(candidate.accuracyMeters <= GPS_RULES.preferredAccuracyMeters ? 'good' : 'weak')
        } else {
          setGpsQuality('weak')
        }
        finishIfReady()
        if (trackingRef.current) {
          const previousGapCount = gpsTrackRef.current.longGapCount
          const result = forceGpsBreakRef.current
            ? appendGpsBreak(gpsTrackRef.current, candidate)
            : appendGpsSample(gpsTrackRef.current, candidate)
          if (forceGpsBreakRef.current && result.accepted) forceGpsBreakRef.current = false
          gpsTrackRef.current = result.track
          setGpsTrack(result.track)
          if (result.track.longGapCount > previousGapCount) {
            setGpsQuality('interrupted')
            void interruptRun('A GPS gap was too long to connect safely. The run was paused and the route will restart from a fresh fix.')
            return
          }
          if (candidate.accuracyMeters <= GPS_RULES.maximumAccuracyMeters && result.reason !== 'stale' && result.reason !== 'invalid') lastGoodGpsMsRef.current = Date.now()
          if (result.reason === 'jump') setGpsQuality('weak')
          if (result.track.distanceMeters >= TARGET_DISTANCE_METERS && flowRef.current === 'running') setFlowState('ready_to_finish')
        }
      }, (cause) => {
        const message = cause.code === cause.PERMISSION_DENIED ? 'Location permission was denied. Allow location access in your browser settings, then retry.' : cause.code === cause.TIMEOUT ? 'GPS did not get a usable fix in time. Move outdoors and retry.' : 'GPS is unavailable. Check location services and retry.'
        if (!resolved) fail(new Error(message))
        else { setGpsQuality('interrupted'); void interruptRun(message) }
      }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20_000 })
      const timeout = window.setTimeout(() => {
        const missing: string[] = []
        if (!fix) missing.push('a GPS fix within the accuracy limit')
        if (!sensorSeenRef.current.accelerometer) missing.push('accelerometer readings')
        if (!sensorSeenRef.current.gyroscope) missing.push('gyroscope rotation readings')
        fail(new Error(`Waiting for ${missing.join(' and ')} timed out. Check permissions, keep the phone still for a moment, and retry.`))
      }, 25_000)
    })
  }

  async function begin(mode: 'new' | 'resume', permission: Promise<string>) {
    if (!navigator.onLine) { setError('An internet connection is required to create or save a run.'); setFlowState('blocked'); return }
    setError('')
    setNotice('')
    setFlowState('checking_permissions')
    try {
      const permissionResult = await permission
      if (!mountedRef.current || !userRef.current) return
      if (permissionResult !== 'granted') throw new Error('Motion permission was not granted. Allow motion access and retry.')
      setFlowState('calibrating')
      await calibrate()
      if (!mountedRef.current || !userRef.current) return
      const current = sessionRef.current
      const created = mode === 'new' ? await startRun() : current ? await resumeRun(current.id) : null
      if (!created) throw new Error('The saved run session is missing. Reload and discard the unfinished attempt before starting again.')
      if (!mountedRef.current || !userRef.current) {
        if (mode === 'new') await discardRun(created.id).catch(() => undefined)
        else await pauseRun(created.id).catch(() => undefined)
        return
      }
      saveSession(created)
      activeBaseSecondsRef.current = created.active_duration_seconds
      activeSinceMsRef.current = Date.now()
      if (mode === 'new') {
        detectorRef.current = new RunMotionDetector()
        gpsTrackRef.current = createGpsTrack()
      }
      forceGpsBreakRef.current = true
      setGpsTrack(gpsTrackRef.current)
      trackingRef.current = true
      lastGoodGpsMsRef.current = Date.now()
      lastAccelMsRef.current = Date.now()
      lastGyroMsRef.current = Date.now()
      setElapsedSeconds(Math.floor(activeBaseSecondsRef.current))
      setMotionSummary(detectorRef.current.summary())
      setFlowState(gpsTrackRef.current.distanceMeters >= TARGET_DISTANCE_METERS ? 'ready_to_finish' : 'running')
      await requestWakeLock()
    } catch (cause) {
      stopSensors()
      if (!mountedRef.current) return
      setFlowState('blocked')
      setError(cause instanceof Error ? cause.message : 'The run could not start. Check permissions and try again.')
    }
  }

  function handleStart() {
    if (!navigator.onLine) { setFlowState('blocked'); setError('An internet connection is required to create and save a run. Reconnect, then retry.'); return }
    setSensorAvailability({ accelerometer: false, gyroscope: false })
    try {
      const permission = motionPermissionFromTap()
      void begin('new', permission)
    } catch (cause) {
      setFlowState('blocked')
      setError(cause instanceof Error ? cause.message : 'Motion sensors are not available in this browser.')
    }
  }

  function handleResume() {
    if (!navigator.onLine) { setError('Reconnect before resuming; the server must record the active session.'); return }
    setSensorAvailability({ accelerometer: false, gyroscope: false })
    try {
      const permission = motionPermissionFromTap()
      void begin('resume', permission)
    } catch (cause) {
      setFlowState('blocked')
      setError(cause instanceof Error ? cause.message : 'Motion sensors are not available in this browser.')
    }
  }

  async function interruptRun(reason: string) {
    const current = sessionRef.current
    if (!current || (flowRef.current !== 'running' && flowRef.current !== 'ready_to_finish')) return
    setFlowState('pause_error')
    setError(reason)
    stopSensors()
    activeBaseSecondsRef.current = Math.floor(activeElapsedMs() / 1000)
    activeSinceMsRef.current = null
    try {
      const paused = await pauseRun(current.id)
      saveSession(paused)
      activeBaseSecondsRef.current = paused.active_duration_seconds
      setFlowState('gps_interrupted')
    } catch (cause) {
      setError(`${reason} We could not save the pause. Reconnect and retry the pause before resuming.`)
    }
  }

  async function pauseCurrentRun() {
    const current = sessionRef.current
    if (!current) return
    stopSensors()
    setFlowState('pause_error')
    setError('Saving paused run…')
    activeBaseSecondsRef.current = Math.floor(activeElapsedMs() / 1000)
    activeSinceMsRef.current = null
    try {
      const paused = await pauseRun(current.id)
      saveSession(paused)
      activeBaseSecondsRef.current = paused.active_duration_seconds
      setFlowState('paused')
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? `Could not save pause: ${cause.message}` : 'Could not save pause. Reconnect and retry.')
    }
  }

  async function discardCurrentRun() {
    const current = sessionRef.current
    if (!current) return
    stopSensors()
    try {
      const discarded = await discardRun(current.id)
      saveSession(discarded)
      gpsTrackRef.current = createGpsTrack()
      setGpsTrack(gpsTrackRef.current)
      detectorRef.current = new RunMotionDetector()
      setMotionSummary(detectorRef.current.summary())
      activeSinceMsRef.current = null
      setFlowState('discarded')
      setError('')
    } catch (cause) {
      setFlowState(current.status === 'in_progress' ? 'pause_error' : 'paused')
      setError(cause instanceof Error ? `Could not discard the run: ${cause.message}` : 'Could not discard the run. Reconnect and retry.')
    }
  }

  async function submitRun() {
    let current = sessionRef.current
    if (!current) return
    trackingRef.current = false
    stopSensors()
    setFlowState('submitting')
    setError('')
    try {
      const latestSession = await getOpenRun()
      if (!latestSession) {
        const saved = (await getRunHistory()).find((run) => run.id === current?.id)
        if (saved?.status === 'completed' && saved.verification_status === 'passed') {
          saveSession(saved)
          setFlowState('completed')
          return
        }
        if (saved?.status === 'rejected') {
          saveSession(saved)
          setError(saved.result_message ?? 'The server did not accept this run.')
          setFlowState('rejected')
          return
        }
        throw new Error('No unfinished session was found. Reload run history before retrying.')
      }
      current = latestSession
      let paused = current
      if (current.status === 'in_progress') paused = await pauseRun(current.id)
      saveSession(paused)
      const result = await completeRun(current.id, gpsTrackRef.current.samples, detectorRef.current.summary())
      saveSession(result)
      gpsTrackRef.current = createGpsTrack()
      setGpsTrack(gpsTrackRef.current)
      detectorRef.current = new RunMotionDetector()
      if (result.status === 'completed' && result.verification_status === 'passed') {
        setFlowState('completed')
      } else {
        setError(result.result_message ?? 'The server could not verify this run.')
        setFlowState('rejected')
      }
    } catch (cause) {
      setFlowState('submit_error')
      setError(cause instanceof Error ? `${cause.message} Your GPS evidence is still only in this page's memory; keep the page open and retry while online.` : 'Could not save the run. Keep this page open and retry while online.')
    }
  }

  async function retryPause() {
    const current = await getOpenRun().catch(() => null)
    if (!current) { setError('The run pause could not be checked. Reconnect and retry.'); return }
    saveSession(current)
    if (current.status === 'paused') { setFlowState('gps_interrupted'); setError(''); return }
    await pauseCurrentRun()
  }

  async function abandonRecoveredRun() {
    const current = sessionRef.current
    if (!current) return
    try {
      const discarded = await discardRun(current.id)
      saveSession(discarded)
      setFlowState('discarded')
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not abandon the unfinished run.')
    }
  }

  const progress = Math.min(1, gpsTrack.distanceMeters / TARGET_DISTANCE_METERS)
  const canSubmit = gpsTrack.distanceMeters >= TARGET_DISTANCE_METERS && hasSustainedMovement(motionSummary)
  const isActive = flow === 'running' || flow === 'ready_to_finish'
  const distanceMiles = gpsTrack.distanceMeters / TARGET_DISTANCE_METERS
  const showRunMap = !['completed', 'rejected', 'discarded'].includes(flow)

  if (authLoading || loadingRun) return <div className="card loading-card" role="status">{authLoading ? 'Restoring your account…' : 'Loading your saved run…'}</div>
  if (!user) return <AuthPanel />
  if (!supabaseConfigured) return <AuthPanel />

  return <>
    <PageIntro eyebrow="Sensor-verified task" title="Run 1 mile">A real GPS-tracked mile with accelerometer and gyroscope checks.</PageIntro>
    <section className="card run-privacy-note"><ShieldCheck size={19} /><p>Location and movement are used only while a run is active. GPS samples are sent for server validation, then discarded; saved history keeps summary metrics only. The live map uses OpenStreetMap tiles.</p></section>

    {showRunMap && <RunTrackMap track={gpsTrack} />}

    {(flow === 'ready' || flow === 'blocked') && <section className="card run-start-card">
      <div className="run-start-heading"><Badge tone="blue">Sensor verified</Badge><Badge>1,609.344 m</Badge></div>
      <h2>Before you start</h2>
      <ul><li>Allow location and motion access when your browser asks.</li><li>Carry the phone securely in a pocket or armband, or hold it consistently.</li><li>Keep the phone position and orientation steady throughout the run.</li><li>Keep this HTTPS page visible and the phone awake. Browser tracking may pause if you switch apps or lock the screen.</li></ul>
      <div className="run-start-sensors"><span><MapPin size={16} />GPS is used for distance</span><span><Activity size={16} />Motion sensors check run-like movement</span></div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <Button variant="blue" onClick={handleStart}>{flow === 'blocked' ? 'Retry permissions and GPS' : 'Start run'}</Button>
    </section>}

    {(flow === 'checking_permissions' || flow === 'calibrating') && <section className="card run-calibration" role="status" aria-live="polite">
      <p className="eyebrow"><span />{flow === 'checking_permissions' ? 'Checking permissions' : 'Checking your phone'}</p>
      <h2>{flow === 'checking_permissions' ? 'Allow motion access' : 'Waiting for live sensor readings'}</h2>
      <p>We need one accurate GPS fix plus actual accelerometer and gyroscope readings before the official session starts.</p>
      <div className="run-readiness"><span className={gpsQuality === 'good' ? 'ready' : ''}><MapPin size={16} />GPS {gpsQuality === 'good' ? 'ready' : gpsQuality === 'weak' ? 'signal is weak' : 'acquiring'}</span><span className={sensorAvailability.accelerometer ? 'ready' : ''}><Activity size={16} />Accelerometer {sensorAvailability.accelerometer ? 'active' : 'waiting'}</span><span className={sensorAvailability.gyroscope ? 'ready' : ''}><Activity size={16} />Gyroscope {sensorAvailability.gyroscope ? 'active' : 'waiting'}</span></div>
      {error && <p className="auth-error" role="alert">{error}</p>}
    </section>}

    {flow === 'recovery' && <section className="card run-calibration">
      <Badge tone="yellow">Unfinished server session</Badge><h2>Run data cannot be recovered</h2>
      <p>The route and sensor samples were kept only in memory and were lost when this page closed. To protect your result, this session cannot resume with invented distance. Discard it to start a fresh run.</p>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <Button variant="blue" onClick={abandonRecoveredRun}>Discard unfinished run</Button>
    </section>}

    {(flow === 'running' || flow === 'ready_to_finish' || flow === 'paused' || flow === 'gps_interrupted' || flow === 'pause_error' || flow === 'submitting' || flow === 'submit_error') && <section className="card live-run-card">
      <div className="live-run-heading"><div><p className="eyebrow"><span />{flow === 'ready_to_finish' ? 'Target reached' : flow === 'paused' || flow === 'gps_interrupted' ? 'Run paused' : flow === 'submitting' ? 'Saving run evidence' : isActive ? 'Run in progress' : 'Run needs attention'}</p><h2>{flow === 'gps_interrupted' ? 'GPS or sensor interrupted' : 'Keep your pace comfortable'}</h2></div><Badge tone={flow === 'running' || flow === 'ready_to_finish' ? navigator.onLine ? 'green' : 'yellow' : 'yellow'}>{isActive ? navigator.onLine ? 'Tracking' : 'Unsaved · offline' : flow === 'submitting' ? 'Saving' : 'Paused'}</Badge></div>
      <div className="live-run-metrics">
        <div className="live-run-distance"><span>GPS distance</span><strong>{distanceMiles.toFixed(2)} <small>/ 1.00 mi</small></strong><div className="run-progress-track" role="progressbar" aria-label="Accepted GPS distance toward one mile" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(progress * 100))}><span style={{ width: `${progress * 100}%` }} /></div></div>
        <div><span>Active time</span><strong>{elapsedLabel(elapsedSeconds)}</strong></div>
        {gpsTrack.distanceMeters >= 100 && elapsedSeconds > 0 && <div><span>Average pace</span><strong>{paceLabel(gpsTrack.distanceMeters, elapsedSeconds)}</strong></div>}
        <div><span>Step estimate</span><strong>{motionSummary.step_count}</strong></div>
        {motionSummary.average_cadence_spm !== null && <div><span>Cadence</span><strong>{Math.round(motionSummary.average_cadence_spm)} spm</strong></div>}
      </div>
      <div className="run-readiness live-readiness"><span className={isActive && gpsQuality === 'good' ? 'ready' : gpsQuality === 'weak' || gpsQuality === 'interrupted' ? 'attention' : ''}><MapPin size={16} />GPS: {isActive ? gpsQuality : 'paused'}</span><span className={isActive && sensorAvailability.accelerometer ? 'ready' : isActive ? 'attention' : ''}><Activity size={16} />Accelerometer: {isActive ? sensorAvailability.accelerometer ? 'active' : 'unavailable' : 'paused'}</span><span className={isActive && sensorAvailability.gyroscope ? 'ready' : isActive ? 'attention' : ''}><Activity size={16} />Gyroscope: {isActive ? sensorAvailability.gyroscope ? 'active' : 'unavailable' : 'paused'}</span><span className={wakeStatus.startsWith('Active') ? 'ready' : 'attention'}><ShieldCheck size={16} />Screen: {wakeStatus}</span></div>
      {notice && <p className="run-notice" role="status">{notice}</p>}
      {error && <p className={flow === 'submit_error' || flow === 'pause_error' ? 'auth-error' : 'run-notice'} role="status">{error}</p>}
      {flow === 'submit_error' && <p className="run-notice">No completion has been recorded. Reconnect and retry; no run history is shown until the server accepts the evidence.</p>}
      {flow === 'ready_to_finish' && <div className="run-finish-check"><Check size={17} /><span>{hasSustainedMovement(motionSummary) ? 'Distance and movement checks are ready for server validation.' : 'One mile reached. Keep moving until sustained accelerometer and gyroscope checks are ready.'}</span></div>}
      <div className="run-control-row">
        {(flow === 'running' || flow === 'ready_to_finish') && <Button onClick={pauseCurrentRun}><Pause size={16} />Pause</Button>}
        {(flow === 'paused' || flow === 'gps_interrupted') && <Button variant="blue" onClick={handleResume}><Play size={16} />Retry sensors and resume</Button>}
        {flow === 'pause_error' && <Button variant="blue" onClick={retryPause}>Retry saving pause</Button>}
        {(flow === 'running' || flow === 'ready_to_finish' || flow === 'paused' || flow === 'gps_interrupted' || flow === 'pause_error') && <Button variant="plain" onClick={discardCurrentRun}><Trash2 size={16} />Discard run</Button>}
        {(flow === 'ready_to_finish' || flow === 'submit_error') && <Button variant="blue" onClick={submitRun} disabled={!canSubmit || !navigator.onLine}>{flow === 'submit_error' ? 'Retry server validation' : 'Finish and verify run'}</Button>}
        {flow === 'submitting' && <Button variant="blue" disabled>Submitting to server…</Button>}
      </div>
      <p className="run-limits">GPS determines distance. Sensors provide run-like movement evidence; this browser check is not cryptographic proof of a human run.</p>
    </section>}

    {(flow === 'completed' || flow === 'rejected' || flow === 'discarded') && <section className="card run-result-card" role="status">
      <Badge tone={flow === 'completed' ? 'green' : 'yellow'}>{flow === 'completed' ? 'Server verified' : flow === 'discarded' ? 'Run discarded' : 'Run not verified'}</Badge>
      <h2>{flow === 'completed' ? 'One mile saved' : flow === 'discarded' ? 'Run discarded' : 'Run did not pass validation'}</h2>
      <p>{session?.result_message ?? (flow === 'discarded' ? 'No run result was saved.' : 'The server did not accept this run.')}</p>
      {flow === 'completed' && <div className="run-result-distance"><strong>{((session?.distance_meters ?? 0) / TARGET_DISTANCE_METERS).toFixed(2)} mi</strong><span>{elapsedLabel(session?.active_duration_seconds ?? elapsedSeconds)} active · {session?.step_count ?? 0} step estimate</span></div>}
      <div className="run-control-row"><Link className="button button-blue" to="/runs">View private run history</Link><Link className="button button-plain" to="/today">Back to Today</Link></div>
    </section>}

    <details className="card run-technical-note"><summary>How this run is checked</summary><p>GPS positions are filtered for accuracy, stale readings, stationary jitter, long gaps, and implausible jumps. The server recalculates the accepted distance from the submitted fixes. Accelerometer peaks estimate cadence; gyroscope rotation only corroborates movement and never contributes distance. Raw GPS samples are discarded after validation.</p><p>Detector thresholds are provisional until checked against physical phone runs. The feature requires HTTPS, working GPS, usable accelerometer and gyroscope data, and an internet connection to save.</p></details>
  </>
}
