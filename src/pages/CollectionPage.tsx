import { useMemo, useState } from 'react'
import { Check, LockKeyhole, Sparkles } from 'lucide-react'
import { Badge, Button, Dialog, PageIntro, PetMark, StatMeter } from '../components'
import { pets } from '../data'
import { useDemo } from '../state'
import type { Pet, Rarity } from '../types'

const rarities = ['All', 'Common', 'Rare', 'Mythic', 'Legendary', 'Godly'] as const

export function CollectionPage() {
  const { preferences, mood, setActivePet } = useDemo()
  const [filter, setFilter] = useState<(typeof rarities)[number]>('All')
  const [selected, setSelected] = useState<Pet | null>(null)
  const [cosmetic, setCosmetic] = useState('None')
  const active = pets.find((pet) => pet.id === preferences.activePetId) ?? pets[0]
  const visiblePets = useMemo(() => pets.filter((pet) => filter === 'All' || pet.rarity === filter), [filter])
  const counts = pets.reduce<Record<Rarity, number>>((result, pet) => { result[pet.rarity] += 1; return result }, { Common: 0, Rare: 0, Mythic: 0, Legendary: 0, Godly: 0 })

  return <>
    <PageIntro eyebrow="Your companions" title="Collection">Companions reflect your activity over time. They never affect points or verification.</PageIntro>
    <section className="active-pet-card card"><div className="active-pet-art"><PetMark pet={active} large emotion={mood} /><span className="portrait-shadow" /></div><div className="active-pet-details"><Badge tone="rarity">{active.rarity}</Badge><h2>{preferences.petName}</h2><p>{active.species} · Level 4 · {active.bodyPlan} · {mood}</p><p className="pet-progress-copy">240 / 350 XP toward the next level</p><div className="pet-progress-track"><span /></div><div className="active-pet-attributes"><StatMeter label="Physical" value={58} /><StatMeter label="Cognitive" value={55} tone="yellow" /></div><Button variant="plain" onClick={() => setSelected(active)}><Sparkles size={15} />Customize companion</Button></div></section>
    <section className="collection-section"><div className="section-heading"><div><p className="eyebrow"><span />{pets.length} companions</p><h2>Companion shelf</h2></div><span className="demo-caption">Rarity distribution follows the Phase 1 brief.</span></div><div className="collection-summary">{Object.entries(counts).map(([rarity, count]) => <span key={rarity}><Badge tone="rarity">{rarity}</Badge><strong>{count}</strong></span>)}</div><div className="rarity-filters" role="group" aria-label="Filter companions by rarity">{rarities.map((rarity) => <button key={rarity} className={filter === rarity ? 'filter-active' : ''} onClick={() => setFilter(rarity)} aria-pressed={filter === rarity}>{rarity}</button>)}</div>
      <div className="pet-grid">{visiblePets.map((pet) => <button key={pet.id} className={`pet-card card ${!pet.owned ? 'pet-card-locked' : ''} ${pet.id === active.id ? 'pet-card-active' : ''}`} onClick={() => setSelected(pet)} aria-label={`${pet.name}, ${pet.rarity}${pet.owned ? ', available' : ', locked'}`}><div className="pet-card-art" style={pet.spriteBackground ? { backgroundColor: pet.spriteBackground } : undefined}><PetMark pet={pet} large muted={!pet.owned} />{pet.owned ? <span className="pet-owned-check"><Check size={13} /></span> : <span className="pet-lock"><LockKeyhole size={13} /></span>}</div><strong>{pet.name}</strong><Badge tone="rarity">{pet.rarity}</Badge><span className="pet-card-species">{pet.species}</span></button>)}</div>
    </section>
    {selected && <Dialog title={selected.name} onClose={() => setSelected(null)}><div className="pet-detail-head"><PetMark pet={selected} large muted={!selected.owned} /><div><Badge tone="rarity">{selected.rarity}</Badge><p>{selected.species}</p><small>{selected.bodyPlan} body plan · Level {selected.owned ? 4 : 1}</small></div></div><div className="pet-detail-stats"><StatMeter label="Physical attribute progress" value={selected.owned ? 58 : 0} /><StatMeter label="Cognitive attribute progress" value={selected.owned ? 55 : 0} tone="yellow" /></div><p className="muted">Rarity is a collection label only. It does not change stats, task difficulty, rewards, or leaderboard rank.</p>{selected.owned ? <><fieldset className="cosmetic-fieldset"><legend>Accessory · cosmetic only</legend>{['None', 'Bandana', 'Star pin'].map((item) => <button type="button" key={item} className={`choice ${cosmetic === item ? 'choice-selected' : ''}`} onClick={() => setCosmetic(item)}>{item}</button>)}</fieldset><div className="task-dialog-actions"><Button variant="green" onClick={() => { setActivePet(selected.id); setSelected(null) }}>{selected.id === active.id ? 'Active companion' : 'Set active'}</Button><Button onClick={() => setSelected(null)}>Done</Button></div></> : <div className="locked-note"><LockKeyhole size={16} />This companion is locked in the demo catalogue. Unlocks will be connected in Phase 2.</div>}</Dialog>}
  </>
}
