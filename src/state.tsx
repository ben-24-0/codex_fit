import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { defaultPreferences, pets } from './data'
import type { PetMood, TrainerPreferences } from './types'

interface DemoState {
  preferences: TrainerPreferences
  completedTaskIds: string[]
  startedAt: Record<string, number>
  mood: PetMood
  petCount: number
  setPreferences: (value: TrainerPreferences) => void
  startTask: (taskId: string) => void
  completeTask: (taskId: string) => void
  petCompanion: () => void
  setMood: (mood: PetMood) => void
  setActivePet: (petId: string) => void
}

const Context = createContext<DemoState | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(defaultPreferences)
  const [completedTaskIds, setCompleted] = useState<string[]>(['mobility'])
  const [startedAt, setStartedAt] = useState<Record<string, number>>({})
  const [mood, setMood] = useState<DemoState['mood']>('Sleepy')
  const [petCount, setPetCount] = useState(0)

  const startTask = useCallback((taskId: string) => {
    setStartedAt((current) => current[taskId] ? current : { ...current, [taskId]: Date.now() })
    setMood('Focused')
  }, [])

  const completeTask = useCallback((taskId: string) => {
    setCompleted((current) => current.includes(taskId) ? current : [...current, taskId])
    setStartedAt((current) => {
      const next = { ...current }
      delete next[taskId]
      return next
    })
    setMood('Proud')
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
    preferences, completedTaskIds, startedAt, mood, petCount,
    setPreferences, startTask, completeTask, petCompanion, setMood, setActivePet,
  }), [preferences, completedTaskIds, startedAt, mood, petCount, startTask, completeTask, petCompanion, setActivePet])

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useDemo() {
  const value = useContext(Context)
  if (!value) throw new Error('useDemo must be used inside DemoProvider')
  return value
}
