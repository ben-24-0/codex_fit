import type { Board, Pet, Task, Trainer, TrainerPreferences } from './types'

// The five named companions below are from the linked Figma Make preview.
// The other catalogue entries are the names and body plans in PLAN (2).md;
// they stay locked and use neutral interface icons until Figma artwork exists.
export const pets: Pet[] = [
  { id: 'mossling', name: 'Mossling', species: 'Mossy garden guardian', rarity: 'Common', bodyPlan: 'Quadrupedal', icon: 'sprout', spriteSrc: '/pets/mossling.png', spriteBackground: '#e2f4d0', owned: true },
  { id: 'emberkit', name: 'Emberkit', species: 'Ember-marked fox', rarity: 'Common', bodyPlan: 'Quadrupedal', icon: 'flame', owned: true },
  { id: 'bramblehop', name: 'Bramblehop', species: 'Long-eared hare', rarity: 'Common', bodyPlan: 'Bipedal', icon: 'rabbit', owned: true },
  { id: 'pebblehorn', name: 'Pebblehorn', species: 'Stone-horned ram', rarity: 'Common', bodyPlan: 'Quadrupedal', icon: 'mountain', owned: true },
  { id: 'puddlefin', name: 'Puddlefin', species: 'River otter', rarity: 'Common', bodyPlan: 'Quadrupedal', icon: 'waves', owned: true },
  { id: 'cinderpaw', name: 'Cinderpaw', species: 'Red forest climber', rarity: 'Common', bodyPlan: 'Bipedal', icon: 'paw', owned: true },
  { id: 'cloudwing', name: 'Cloudwing', species: 'Cloud-feathered owl', rarity: 'Common', bodyPlan: 'Bipedal', icon: 'cloud', owned: true },
  { id: 'moonhare', name: 'Moonhare', species: 'Moonlit hare', rarity: 'Rare', bodyPlan: 'Bipedal', icon: 'rabbit', spriteSrc: '/pets/moonhare.png', spriteBackground: '#e9e2fc', owned: true },
  { id: 'voltlynx', name: 'Voltlynx', species: 'Electric-marked lynx', rarity: 'Rare', bodyPlan: 'Quadrupedal', icon: 'bolt', owned: false },
  { id: 'frostfang', name: 'Frostfang', species: 'Icy mountain wolf', rarity: 'Rare', bodyPlan: 'Quadrupedal', icon: 'paw', owned: false },
  { id: 'quillguard', name: 'Quillguard', species: 'Armoured crested bird', rarity: 'Rare', bodyPlan: 'Bipedal', icon: 'shield', owned: false },
  { id: 'rillrunner', name: 'Rillrunner', species: 'Riverbank runner', rarity: 'Rare', bodyPlan: 'Quadrupedal', icon: 'waves', owned: false },
  { id: 'emberfox', name: 'Emberfox', species: 'Bright-tailed fox', rarity: 'Mythic', bodyPlan: 'Quadrupedal', icon: 'flame', spriteSrc: '/pets/emberfox.png', spriteBackground: '#ffe3cf', owned: true },
  { id: 'astralhart', name: 'Astralhart', species: 'Celestial deer', rarity: 'Mythic', bodyPlan: 'Quadrupedal', icon: 'star', owned: false },
  { id: 'pyrewing', name: 'Pyrewing', species: 'Two-legged phoenix', rarity: 'Mythic', bodyPlan: 'Bipedal', icon: 'flame', owned: false },
  { id: 'glaciermaw', name: 'Glaciermaw', species: 'Crystal-backed bear', rarity: 'Mythic', bodyPlan: 'Quadrupedal', icon: 'mountain', owned: false },
  { id: 'granite-ram', name: 'Granite Ram', species: 'Stone ridge ram', rarity: 'Legendary', bodyPlan: 'Quadrupedal', icon: 'mountain', spriteSrc: '/pets/granite-ram.png', spriteBackground: '#d9eef5', owned: true },
  { id: 'tempestdrake', name: 'Tempestdrake', species: 'Storm-winged dragon', rarity: 'Legendary', bodyPlan: 'Bipedal', icon: 'bolt', owned: false },
  { id: 'moonwarden', name: 'Moonwarden', species: 'Moon-marked tiger', rarity: 'Legendary', bodyPlan: 'Quadrupedal', icon: 'moon', owned: false },
  { id: 'suncrest-finch', name: 'Suncrest Finch', species: 'Sun-crested finch', rarity: 'Godly', bodyPlan: 'Bipedal', icon: 'bird', spriteSrc: '/pets/suncrest-finch.png', spriteBackground: '#fff0ca', owned: true },
]

export const tasks: Task[] = [
  { id: 'walk', title: '10-minute brisk walk', category: 'Physical', attribute: 'Endurance', level: 'Beginner', duration: 10, minimumActiveDurationSeconds: 600, verification: 'Self-reported', instructions: 'Walk at a comfortable pace, indoors or outside. Slow down or stop whenever you need to.', reward: 30 },
  { id: 'memory', title: 'Memory match', category: 'Cognitive', attribute: 'Memory', level: 'Beginner', duration: 5, minimumActiveDurationSeconds: 30, verification: 'App-verified', instructions: 'Study the pattern, then choose the matching option.', reward: 40, quiz: { question: 'Which pattern did you see?', options: ['Square · Circle · Star', 'Circle · Square · Star', 'Star · Square · Circle'], answer: 1 } },
  { id: 'mobility', title: 'Full-body mobility', category: 'Physical', attribute: 'Mobility', level: 'Beginner', duration: 8, minimumActiveDurationSeconds: 480, verification: 'Self-reported', instructions: 'Take a short break to move gently and loosen up. Keep each stretch comfortable.', reward: 25 },
  { id: 'run-one-mile', title: 'Run 1 mile', category: 'Physical', attribute: 'Endurance', level: 'Intermediate', duration: 20, minimumActiveDurationSeconds: 0, verification: 'Sensor-verified', instructions: 'Track one real mile using GPS, with accelerometer and gyroscope signals checked by the server.', reward: 0 },
  { id: 'logic', title: 'Logic warm-up', category: 'Cognitive', attribute: 'Logic', level: 'Intermediate', duration: 4, minimumActiveDurationSeconds: 30, verification: 'App-verified', instructions: 'Spot the rule behind this number sequence.', reward: 35, quiz: { question: 'What comes next: 2, 4, 8, 16, …?', options: ['18', '24', '32'], answer: 2 } },
  { id: 'plank', title: 'Core hold', category: 'Physical', attribute: 'Core strength', level: 'Intermediate', duration: 5, minimumActiveDurationSeconds: 120, verification: 'Sensor-verified (demo)', instructions: 'Hold a comfortable plank or choose the supported knee variation. The rep display is simulated and does not use a camera.', reward: 40, targetReps: 8 },
  { id: 'reading', title: 'Read and reflect', category: 'Cognitive', attribute: 'Reading comprehension', level: 'Beginner', duration: 7, minimumActiveDurationSeconds: 45, verification: 'App-verified', instructions: 'Read a short passage and answer one question about its main idea.', reward: 35, quiz: { question: 'A short walk can help build…', options: ['A steady habit', 'A medical diagnosis', 'A perfect score'], answer: 0 } },
  { id: 'squats', title: 'Bodyweight squats', category: 'Physical', attribute: 'Lower-body strength', level: 'Beginner', duration: 6, minimumActiveDurationSeconds: 300, verification: 'Sensor-verified (demo)', instructions: 'Use a comfortable range of motion and pause when needed. This is a simulated rep demo, not camera analysis.', reward: 45, targetReps: 10 },
  { id: 'vocabulary', title: 'Vocabulary recall', category: 'Cognitive', attribute: 'Vocabulary', level: 'Beginner', duration: 4, minimumActiveDurationSeconds: 15, verification: 'App-verified', instructions: 'Choose the closest meaning for the word “steady”.', reward: 30, quiz: { question: 'Which word is closest to “steady”?', options: ['Consistent', 'Sudden', 'Unclear'], answer: 0 } },
  { id: 'focus', title: 'Quiet focus', category: 'Cognitive', attribute: 'Focus', level: 'Intermediate', duration: 6, minimumActiveDurationSeconds: 360, verification: 'Self-reported', instructions: 'Take six quiet minutes for one small task. This is a personal check-in, not an attention test.', reward: 25 },
  { id: 'chess', title: 'Chess pattern', category: 'Cognitive', attribute: 'Logic', level: 'Advanced', duration: 8, minimumActiveDurationSeconds: 30, verification: 'App-verified', instructions: 'Choose the move that safely protects the rook.', reward: 45, quiz: { question: 'Which move keeps the rook protected?', options: ['Move it to a safe square', 'Leave it under attack', 'Skip the turn'], answer: 0 } },
  { id: 'stretch', title: 'Shoulder reset', category: 'Physical', attribute: 'Mobility', level: 'Beginner', duration: 5, minimumActiveDurationSeconds: 300, verification: 'Self-reported', instructions: 'Try a short, gentle shoulder mobility routine. Stop if it feels uncomfortable.', reward: 20 },
]

export const trainers: Trainer[] = [
  { id: 'maya', name: 'Maya Chen', petId: 'moonhare', petName: 'Orbit', level: 5, rarity: 'Rare', score: 85, movement: '↑ 1', physical: 60, cognitive: 58, friend: true },
  { id: 'jordan', name: 'Jordan Ellis', petId: 'emberfox', petName: 'Pip', level: 6, rarity: 'Mythic', score: 75, movement: '↓ 1', physical: 62, cognitive: 60, friend: true },
  { id: 'alex', name: 'Alex Morgan (you)', petId: 'mossling', petName: 'Sprout', level: 4, rarity: 'Common', score: 64, movement: '—', physical: 58, cognitive: 55, friend: true },
  { id: 'sam', name: 'Sam Rivera', petId: 'suncrest-finch', petName: 'Sol', level: 3, rarity: 'Godly', score: 61, movement: '↑ 2', physical: 55, cognitive: 64, friend: false },
  { id: 'taylor', name: 'Taylor Brooks', petId: 'granite-ram', petName: 'Rook', level: 7, rarity: 'Legendary', score: 59, movement: '↓ 1', physical: 70, cognitive: 48, friend: false },
  { id: 'lee', name: 'Lee Park', petId: 'bramblehop', petName: 'Pipkin', level: 2, rarity: 'Common', score: 52, movement: '—', physical: 49, cognitive: 61, friend: false },
]

// The requested Kochi coordinates anchor the Explore map demo.
export const demoCenter = { lat: 10.047077450994122, lng: 76.33520059637269, label: 'CUSAT, Kochi' }
export const boards: Board[] = [
  { id: 'cusat', name: 'CUSAT College', type: 'College', lat: 10.047077450994122, lng: 76.33520059637269, count: 1, description: 'One sample quest at the campus: complete a quick memory match.', taskIds: ['memory'] },
  { id: 'lulu-mall', name: 'Lulu Mall', type: 'Mall', lat: 10.02722, lng: 76.30798, count: 1, description: 'A sample run quest near Lulu Mall.', taskIds: ['run-one-mile'] },
]

export const defaultPreferences: TrainerPreferences = {
  name: 'Alex',
  focus: 'Both',
  physicalLevel: 'Beginner',
  cognitiveLevel: 'Beginner',
  dailyMinutes: '10–20 min',
  schedule: 'Flexible · 5 days a week',
  preferredTime: 'Flexible',
  restDays: ['Saturday', 'Sunday'],
  equipment: 'Bodyweight / no equipment',
  avoid: '',
  physicalGoals: ['Endurance', 'Mobility'],
  cognitiveGoals: ['Memory', 'Logic'],
  activePetId: 'mossling',
  petName: 'Sprout',
}

export const physicalAttributes = [
  { name: 'Upper-body strength', value: 58 },
  { name: 'Core strength', value: 42 },
  { name: 'Lower-body strength', value: 73 },
  { name: 'Endurance', value: 66 },
  { name: 'Mobility', value: 51 },
]
export const cognitiveAttributes = [
  { name: 'Memory', value: 78 },
  { name: 'Logic', value: 56 },
  { name: 'Focus', value: 43 },
  { name: 'Reading comprehension', value: 65 },
  { name: 'Vocabulary', value: 31 },
]
