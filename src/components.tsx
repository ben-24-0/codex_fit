import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'
import {
  Bird, Check, ChevronRight, Cloud, Flame, Heart, LockKeyhole, Mountain, Moon,
  PawPrint, Rabbit, Shield, Sprout, Star, Sun, Waves, X, Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { physicalAttributes, cognitiveAttributes, pets } from './data'
import { useDemo } from './state'
import type { Pet, PetMood, Task } from './types'

const petIcons = { sprout: Sprout, rabbit: Rabbit, flame: Flame, mountain: Mountain, bird: Bird, paw: PawPrint, waves: Waves, moon: Moon, shield: Shield, cloud: Cloud, bolt: Zap, star: Star, sun: Sun }

export function PetMark({ pet, large = false, muted = false, emotion }: { pet: Pet; large?: boolean; muted?: boolean; emotion?: PetMood }) {
  const Icon = petIcons[pet.icon]
  const moodLabel = emotion ? `, ${emotion.toLowerCase()} expression` : ''
  const moodSprite = emotion && pet.spriteSrc ? `/pets/expressions/${pet.id}-${emotion.toLowerCase()}.png` : pet.spriteSrc
  return <span className={`pet-mark ${large ? 'pet-mark-large' : ''} ${muted ? 'pet-mark-muted' : ''} ${pet.spriteSrc ? 'pet-mark-sprite' : ''}`} role="img" aria-label={`${pet.species}, ${pet.bodyPlan.toLowerCase()}${moodLabel}`}>
    {moodSprite ? <img className="pet-sprite" src={moodSprite} alt="" draggable={false} /> : <Icon aria-hidden="true" strokeWidth={2.2} />}
  </span>
}

export function Button({ children, variant = 'plain', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'plain' | 'green' | 'blue' | 'dark' | 'yellow' }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'green' | 'yellow' | 'blue' | 'coral' | 'rarity' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}

export function StatMeter({ label, value, tone = 'green' }: { label: string; value: number; tone?: 'green' | 'yellow' | 'coral' }) {
  return <div className="meter"><div className="meter-heading"><span>{label}</span><strong>{value}%</strong></div><div className="meter-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><span className={`meter-fill meter-fill-${tone}`} style={{ width: `${value}%` }} /></div></div>
}

export function PageIntro({ eyebrow, title, children, action }: { eyebrow: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="page-intro"><div><p className="eyebrow"><span />{eyebrow}</p><h1>{title}</h1>{children && <p className="intro-copy">{children}</p>}</div>{action && <div className="intro-action">{action}</div>}</div>
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])
  return <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="dialog card" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <header className="dialog-header"><div><p className="eyebrow"><span />Activity</p><h2 id="dialog-title">{title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button></header>
      {children}
    </section>
  </div>
}

export function PetHero({ onAsk }: { onAsk: () => void }) {
  const { preferences, mood, petCompanion, setMood } = useDemo()
  const activePet = pets.find((pet) => pet.id === preferences.activePetId) ?? pets[0]
  const moodCopy: Record<string, string> = {
    Sleepy: 'A little rest is part of progress.',
    Focused: 'One step at a time. You’ve got this.',
    Proud: 'That was a good step forward.',
    Cheerful: 'Ready when you are.',
    Resting: 'Rest days count as care, too.',
  }
  return <section className="companion-card card">
    <div className="companion-top"><span className="eyebrow"><span className="cube" />Active companion</span><Link to="/collection" className="text-link">Collection <ChevronRight size={16} /></Link></div>
    <div className="companion-main"><div className="companion-copy"><Badge tone="rarity">{activePet.rarity}</Badge><h2>{preferences.petName}</h2><p>{activePet.name} · Level 4</p><Badge tone="yellow"><Heart size={13} />{mood}</Badge></div><div className="companion-portrait"><PetMark pet={activePet} large emotion={mood} /><span className="portrait-shadow" /></div></div>
    <div className="speech-bubble">“{moodCopy[mood]}”</div>
    <div className="companion-stats"><StatMeter label="Vitality" value={92} tone="coral" /><StatMeter label="Bond" value={68} tone="yellow" /><StatMeter label="Level XP" value={69} /></div>
    <div className="companion-actions"><Button variant="dark" onClick={petCompanion}><Heart size={16} />Pet companion</Button><Button variant="plain" onClick={() => setMood('Resting')}><Moon size={15} />Let rest</Button><Button variant="plain" onClick={onAsk}>Ask for a task <ChevronRight size={16} /></Button></div>
  </section>
}

export function TaskCard({ task, onOpen, status }: { task: Task; onOpen: () => void; status: 'Not started' | 'In progress' | 'Completed' }) {
  const verificationTone = task.verification === 'Self-reported' ? 'yellow' : task.verification === 'App-verified' ? 'blue' : 'coral'
  const buttonText = status === 'Completed' ? 'View result' : status === 'In progress' ? 'Continue' : 'Start task'
  return <article className={`task-card card ${status === 'Completed' ? 'task-card-complete' : ''}`}>
    <div className="task-card-top"><Badge tone={status === 'Completed' ? 'green' : 'neutral'}>{status === 'Completed' && <Check size={12} />}{status}</Badge><Badge>{task.category}</Badge><Badge>{task.level}</Badge></div>
    <div className="task-card-body"><div><h3>{task.title}</h3><p>{task.instructions}</p></div><strong className="task-xp">+{task.reward} XP</strong></div>
    <div className="task-card-bottom"><span>{task.duration} min</span><Badge tone={verificationTone}>{task.verification}</Badge><Button variant={status === 'Completed' ? 'plain' : 'blue'} onClick={onOpen}>{buttonText}<ChevronRight size={15} /></Button></div>
    {task.minimumActiveDurationSeconds > 0 && <small className="task-gate-note">Minimum active time: {Math.ceil(task.minimumActiveDurationSeconds / 60)} min</small>}
  </article>
}

export function RadarChart({ title, values, tint = 'green' }: { title: string; values: { name: string; value: number }[]; tint?: 'green' | 'purple' }) {
  const cx = 128, cy = 116, radius = 76
  const point = (index: number, scale: number) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / values.length
    return `${cx + Math.cos(angle) * radius * scale},${cy + Math.sin(angle) * radius * scale}`
  }
  const labels = values.map((value, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / values.length
    const x = cx + Math.cos(angle) * (radius + 24)
    const y = cy + Math.sin(angle) * (radius + 24)
    return <text key={value.name} x={x} y={y + 4} textAnchor="middle">{value.name.replace(' strength', '').replace('comprehension', 'reading').slice(0, 11)}</text>
  })
  const polygon = values.map((value, index) => point(index, value.value / 100)).join(' ')
  const titleId = `${title.toLowerCase().replaceAll(' ', '-')}-chart-title`
  return <div className="radar-wrap"><svg className="radar" viewBox="0 0 256 232" role="img" aria-labelledby={titleId}>
    <title id={titleId}>{title} companion attributes, on a 0 to 100 scale</title>
    {[0.25, 0.5, 0.75, 1].map((scale) => <polygon key={scale} points={values.map((_, index) => point(index, scale)).join(' ')} className="radar-grid" />)}
    {values.map((_, index) => <line key={index} x1={cx} y1={cy} x2={point(index, 1).split(',')[0]} y2={point(index, 1).split(',')[1]} className="radar-axis" />)}
    <polygon points={polygon} className={`radar-data radar-data-${tint}`} />
    {values.map((value, index) => { const [x, y] = point(index, value.value / 100).split(','); return <circle key={value.name} cx={x} cy={y} r="3" className={`radar-dot radar-dot-${tint}`} /> })}
    {labels}
  </svg><div className="attribute-list">{values.map((item) => <div key={item.name}><span>{item.name}</span><strong>{item.value}/100</strong><div className="attribute-track"><span style={{ width: `${item.value}%` }} /></div></div>)}</div></div>
}

export function AttributePanels() {
  return <div className="attribute-grid"><section className="card panel-card"><h2>Physical attributes</h2><RadarChart title="Physical" values={physicalAttributes} /></section><section className="card panel-card"><h2>Cognitive attributes</h2><RadarChart title="Cognitive" values={cognitiveAttributes} tint="purple" /></section></div>
}

export function VerificationBadge({ level }: { level: Task['verification'] }) {
  const copy = level === 'Self-reported' ? 'You confirm completion yourself. This is saved on this device.' : level === 'App-verified' ? 'The quiz answer is checked in this browser demo and saved on this device.' : level === 'Sensor-verified' ? 'GPS distance and movement evidence are checked by the server.' : 'Rep counting is simulated; no camera is used.'
  const tone = level === 'Self-reported' ? 'yellow' : level === 'App-verified' || level === 'Sensor-verified' ? 'blue' : 'coral'
  return <div className="verification-box"><Badge tone={tone}>{level}</Badge><p>{copy}</p></div>
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon"><LockKeyhole size={18} /></span><strong>{title}</strong><p>{children}</p></div>
}

export function PageNote({ children }: { children: ReactNode }) { return <p className="page-note">{children}</p> }
