import { Award, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AttributePanels, Badge, PageIntro, PetMark } from '../components'
import { pets } from '../data'
import { useDemo } from '../state'

export function ProfilePage() {
  const { preferences, mood } = useDemo()
  const pet = pets.find((entry) => entry.id === preferences.activePetId) ?? pets[0]
  const initials = preferences.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  return <>
    <PageIntro eyebrow="Demo public profile" title="Trainer profile">A small snapshot of your companion progress. Daily history and location stay private.</PageIntro>
    <section className="profile-hero card"><span className="profile-avatar">{initials}</span><div className="profile-trainer"><Badge tone="blue">Trainer</Badge><h2>{preferences.name}</h2><p>Building a steady routine · 3-day demo streak</p><Link to="/onboarding" className="subtle-link">Edit plan preferences <ExternalLink size={14} /></Link></div><div className="profile-pet"><PetMark pet={pet} large emotion={mood} /><div><Badge tone="rarity">{pet.rarity}</Badge><strong>{preferences.petName} · Level 4</strong><span>{pet.name} · {pet.bodyPlan} · {mood}</span></div></div></section>
    <div className="profile-highlights"><section className="card panel-card"><p className="eyebrow"><span />Community</p><h2>Weekly rank</h2><strong className="profile-rank">#3</strong><p>64 verified demo points · overall</p><Link to="/community" className="subtle-link">View leaderboard <ExternalLink size={14} /></Link></section><section className="card panel-card"><p className="eyebrow"><span />Highlights</p><h2>Recent milestones</h2><div className="achievement-list"><div><span className="achievement-icon"><Award size={17} /></span><div><strong>First activity logged</strong><small>Demo achievement</small></div></div><div><span className="achievement-icon"><Sparkles size={17} /></span><div><strong>Three days of showing up</strong><small>Sample streak</small></div></div></div></section><section className="card panel-card profile-privacy"><span className="achievement-icon"><ShieldCheck size={17} /></span><h2>Privacy by default</h2><p>This profile has no exact location or personal daily history.</p></section></div>
    <div className="profile-subheading"><h2>Companion development</h2><Badge>In-app progress</Badge></div><AttributePanels />
    <section className="card profile-collection"><div className="section-heading"><div><p className="eyebrow"><span />Your companions</p><h2>Collection shelf</h2></div><Link to="/collection" className="subtle-link">Open collection <ExternalLink size={14} /></Link></div><div className="profile-pet-row">{pets.filter((item) => item.owned).slice(0, 5).map((item) => <div key={item.id}><PetMark pet={item} /><span>{item.name}</span><Badge tone="rarity">{item.rarity}</Badge></div>)}</div></section>
  </>
}
