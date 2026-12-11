import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { defaultPreferences, pets } from './data'
import type { PetMood, TrainerPreferences } from './types'

interface DemoState {
  preferences: TrainerPreferences
  completedTaskIds: string[]
  taskProgress: TaskProgress[]
  mood: PetMood
  petCount: number
  setPreferences: (value: TrainerPreferences) => void
  startTask: (taskId: string) => void
  tickTask: (taskId: string) => void
  recordTaskAttempt: (taskId: string) => void
  completeTask: (taskId: string, minimumSeconds: number, reward: number) => boolean
  cancelTask: (taskId: string) => void
  petCompanion: () => void
  setMood: (mood: PetMood) => void
  setActivePet: (petId: string) => void
}

export interface TaskProgress {
  taskId: string
  dateKey: string
  status: 'in_progress' | 'completed'
  elapsedSeconds: number
  attempts: number
  startedAt: number
  xp?: number
  completedAt?: number
}

const TASK_PROGRESS_KEY = 'sidequest.task-progress.v1'

function todayKey() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function readTaskProgress(): TaskProgress[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(TASK_PROGRESS_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((record): record is TaskProgress => Boolean(record && typeof record === 'object'
      && typeof record.taskId === 'string'
      && typeof record.dateKey === 'string'
      && (record.status === 'in_progress' || record.status === 'completed')
      && Number.isFinite(record.elapsedSeconds)
      && Number.isFinite(record.attempts)
      && Number.isFinite(record.startedAt)))
  } catch {
    return []
  }
}

const Context = createContext<DemoState | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(defaultPreferences)
  const [taskProgress, setTaskProgress] = useState<TaskProgress[]>(readTaskProgress)
  const taskProgressRef = useRef(taskProgress)
  const [mood, setMood] = useState<DemoState['mood']>('Sleepy')
  const [petCount, setPetCount] = useState(0)

  useEffect(() => {
    taskProgressRef.current = taskProgress
    try { window.localStorage.setItem(TASK_PROGRESS_KEY, JSON.stringify(taskProgress)) } catch { /* The task still works for this session if storage is blocked. */ }
  }, [taskProgress])

  const startTask = useCallback((taskId: string) => {
    const key = todayKey()
    const current = taskProgressRef.current
    if (current.some((record) => record.taskId === taskId && record.dateKey === key)) return
    const next = [{ taskId, dateKey: key, status: 'in_progress' as const, elapsedSeconds: 0, attempts: 0, startedAt: Date.now() }, ...current]
    taskProgressRef.current = next
    setTaskProgress(next)
    setMood('Focused')
  }, [])

  const tickTask = useCallback((taskId: string) => {
    if (document.visibilityState !== 'visible') return
    const key = todayKey()
    const current = taskProgressRef.current
    const index = current.findIndex((record) => record.taskId === taskId && record.dateKey === key && record.status === 'in_progress')
    if (index < 0) return
    const next = [...current]
    next[index] = { ...next[index], elapsedSeconds: next[index].elapsedSeconds + 1 }
    taskProgressRef.current = next
    setTaskProgress(next)
  }, [])

  const recordTaskAttempt = useCallback((taskId: string) => {
    const key = todayKey()
    const current = taskProgressRef.current
    const index = current.findIndex((record) => record.taskId === taskId && record.dateKey === key && record.status === 'in_progress')
    if (index < 0) return
    const next = [...current]
    next[index] = { ...next[index], attempts: next[index].attempts + 1 }
    taskProgressRef.current = next
    setTaskProgress(next)
  }, [])

  const completeTask = useCallback((taskId: string, minimumSeconds: number, reward: number) => {
    const key = todayKey()
    const current = taskProgressRef.current
    const index = current.findIndex((record) => record.taskId === taskId && record.dateKey === key && record.status === 'in_progress')
    if (index < 0 || current[index].elapsedSeconds < minimumSeconds) return false
    const next = [...current]
    next[index] = { ...next[index], status: 'completed', completedAt: Date.now(), xp: Math.max(0, reward) }
    taskProgressRef.current = next
    setTaskProgress(next)
    setMood('Proud')
    return true
  }, [])

  const cancelTask = useCallback((taskId: string) => {
    const key = todayKey()
    const next = taskProgressRef.current.filter((record) => !(record.taskId === taskId && record.dateKey === key && record.status === 'in_progress'))
    if (next.length === taskProgressRef.current.length) return
    taskProgressRef.current = next
    setTaskProgress(next)
    setMood('Sleepy')
  }, [])

  const petCompanion = useCallback(() => {
    setPetCount((count) => count + 1)
    setMood('Cheerful')
  }, [])

  const setActivePet = useCallback((petId: string) => {
    const pet = pets.find((entry) => entry.id === petId)
    if (!pet?.owned) return
    setPreferences((current) => ({ ...current, activePetId: pet.id, petName: pet.id === 'mossling' ? 'Sprout' : pet.name }))
    setMood('Cheerful')
  }, [])

  const value = useMemo(() => ({
    preferences, taskProgress, completedTaskIds: taskProgress.filter((record) => record.dateKey === todayKey() && record.status === 'completed').map((record) => record.taskId), mood, petCount,
    setPreferences, startTask, tickTask, recordTaskAttempt, completeTask, cancelTask, petCompanion, setMood, setActivePet,
  }), [preferences, taskProgress, mood, petCount, startTask, tickTask, recordTaskAttempt, completeTask, cancelTask, petCompanion, setActivePet])

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useDemo() {
  const value = useContext(Context)
  if (!value) throw new Error('useDemo must be used inside DemoProvider')
  return value
}
