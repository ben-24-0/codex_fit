export type Rarity = 'Common' | 'Rare' | 'Mythic' | 'Legendary' | 'Godly'
export type Category = 'Physical' | 'Cognitive'
export type Verification = 'Self-reported' | 'App-verified' | 'Sensor-verified' | 'Sensor-verified (demo)'
export type BodyPlan = 'Bipedal' | 'Quadrupedal'
export type PetMood = 'Sleepy' | 'Focused' | 'Proud' | 'Cheerful' | 'Resting'

export interface Pet {
  id: string
  name: string
  species: string
  rarity: Rarity
  bodyPlan: BodyPlan
  icon: 'sprout' | 'rabbit' | 'flame' | 'mountain' | 'bird' | 'paw' | 'waves' | 'moon' | 'shield' | 'cloud' | 'bolt' | 'star' | 'sun'
  spriteSrc?: string
  spriteBackground?: string
  owned: boolean
}

export interface Quiz {
  question: string
  options: string[]
  answer: number
}

export interface Task {
  id: string
  title: string
  category: Category
  attribute: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  duration: number
  minimumActiveDurationSeconds: number
  verification: Verification
  instructions: string
  reward: number
  quiz?: Quiz
  targetReps?: number
}

export interface Trainer {
  id: string
  name: string
  petId: string
  petName: string
  level: number
  rarity: Rarity
  score: number
  movement: string
  physical: number
  cognitive: number
  friend?: boolean
}

export interface Board {
  id: string
  name: string
  type: 'Gym' | 'College' | 'Park' | 'Mall'
  lat: number
  lng: number
  count: number
  description: string
  taskIds: string[]
}

export interface TrainerPreferences {
  name: string
  focus: 'Physical' | 'Cognitive' | 'Both'
  physicalLevel: string
  cognitiveLevel: string
  dailyMinutes: string
  schedule: string
  preferredTime: string
  restDays: string[]
  equipment: string
  avoid: string
  physicalGoals: string[]
  cognitiveGoals: string[]
  activePetId: string
  petName: string
}
