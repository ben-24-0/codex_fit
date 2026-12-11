import { Activity, ArrowRight, Brain, CalendarDays, CheckCircle2, Compass, Heart, ShieldCheck, Sparkles, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, PageIntro, PetMark } from '../components'
import { pets } from '../data'
import { useDemo } from '../state'
import type { PetMood } from '../types'

const companionShowcase: { id: string; name: string; mood: PetMood }[] = [
  { id: 'mossling', name: 'Sprout', mood: 'Cheerful' },
  { id: 'moonhare', name: 'Orbit', mood: 'Focused' },
  { id: 'emberfox', name: 'Pip', mood: 'Proud' },
  { id: 'granite-ram', name: 'Rook', mood: 'Resting' },
  { id: 'suncrest-finch', name: 'Sol', mood: 'Sleepy' },
]

const steps = [
  { number: '01', icon: Heart, title: 'Sign in and start', copy: 'Create a private account, then open the one live activity in this release: Run 1 mile.' },
  { number: '02', icon: Activity, title: 'Track a real mile', copy: 'GPS measures distance while accelerometer and gyroscope signals check for sustained run-like movement.' },
  { number: '03', icon: CalendarDays, title: 'Review the result', copy: 'The server validates the attempt and saves a private summary. Exact GPS points are discarded after validation.' },
]

const features = [
  { icon: Brain, title: 'Two kinds of fitness', copy: 'The daily plan combines physical activities with memory, logic, reading, and focus tasks.' },
  { icon: ShieldCheck, title: 'One real verification flow', copy: 'Run 1 mile uses GPS distance and motion evidence checked by the server. Other Phase 1 activities remain demos.' },
  { icon: Compass, title: 'Find a place to start', copy: 'Explore a map with sample gym, college, and park boards. Location is optional.' },
  { icon: Users, title: 'Build accountability', copy: 'Compare sample progress, view friends, and try local challenge-request interactions.' },
]

export function AboutPage() {
  const { preferences, mood } = useDemo()
  const selectedPet = pets.find((pet) => pet.id === preferences.activePetId)
  const heroPet = selectedPet?.spriteSrc ? selectedPet : pets[0]
  const heroName = selectedPet?.spriteSrc ? preferences.petName : 'Sprout'

  return <>
    <PageIntro eyebrow="About Sidequest" title="Small quests. Steady progress.">
      Sidequest makes it easier to build physical and cognitive habits with clear activities, visible progress, friendly accountability, and a companion that responds to your effort.
    </PageIntro>

    <section className="about-hero card">
      <div className="about-hero-copy">
        <Badge tone="blue">A fitness and focus companion</Badge>
        <p>Choose a little movement or a little brainwork. Complete a task, see what changed, then come back for the next small step.</p>
        <div className="about-actions">
          <Link to="/today" className="button button-blue">Open Today <ArrowRight size={15} /></Link>
          <Link to="/onboarding" className="button button-plain">Set your focus</Link>
        </div>
        <div className="about-pill-row"><span><Activity size={14} />Physical</span><span><Brain size={14} />Cognitive</span><span><Heart size={14} />Companion-led</span></div>
      </div>
      <div className="about-hero-art">
        <div className="about-pet-stage" style={heroPet.spriteBackground ? { backgroundColor: heroPet.spriteBackground } : undefined}>
          <span className="about-sparkle about-sparkle-one"><Sparkles size={19} /></span><span className="about-sparkle about-sparkle-two"><Star size={15} /></span>
          <PetMark pet={heroPet} large emotion={mood} />
          <span className="about-pet-shadow" />
        </div>
        <div className="about-pet-caption"><div><strong>{heroName}</strong><span>{heroPet.name} · Level 4</span></div><Badge tone="yellow"><Heart size={12} />{mood}</Badge></div>
      </div>
    </section>

    <section className="about-section">
      <div className="about-section-heading"><div><p className="eyebrow"><span />How the first release works</p><h2>One clear loop</h2></div><p>One verified run from sign-in through saved result.</p></div>
      <div className="about-steps">{steps.map(({ number, icon: Icon, title, copy }) => <article className="card about-step" key={number}><div className="about-step-top"><span className="about-step-number">{number}</span><span className="about-step-icon"><Icon size={18} /></span></div><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </section>

    <section className="about-section">
      <div className="about-section-heading"><div><p className="eyebrow"><span />Built around the person</p><h2>Useful tools, not just rewards</h2></div><Link to="/habits" className="subtle-link">View progress <ArrowRight size={14} /></Link></div>
      <div className="about-feature-grid">{features.map(({ icon: Icon, title, copy }) => <article className="card about-feature" key={title}><span className="about-feature-icon"><Icon size={18} /></span><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div>
    </section>

    <section className="about-section about-companions-section">
      <div className="about-section-heading"><div><p className="eyebrow"><span />Meet the companions</p><h2>Expressions change with the moment</h2></div><Link to="/collection" className="subtle-link">Open collection <ArrowRight size={14} /></Link></div>
      <p className="about-section-intro">These sprites come from the Figma design. Their expressions respond when you start a task, finish one, pet your companion, or let them rest.</p>
      <div className="about-companion-grid">{companionShowcase.map(({ id, name, mood: companionMood }) => {
        const pet = pets.find((entry) => entry.id === id)
        if (!pet) return null
        return <article className="card about-companion" key={id}><div className="about-companion-art" style={pet.spriteBackground ? { backgroundColor: pet.spriteBackground } : undefined}><PetMark pet={pet} large emotion={companionMood} /></div><div className="about-companion-copy"><div><strong>{name}</strong><span>{pet.name}</span></div><Badge tone="yellow">{companionMood}</Badge></div></article>
      })}</div>
    </section>

    <section className="about-demo card">
      <div className="about-demo-heading"><span className="about-demo-icon"><CheckCircle2 size={19} /></span><div><p className="eyebrow"><span />What this prototype does</p><h2>Interactive demo, clear boundaries</h2></div></div>
      <div className="about-demo-grid">
        <p>Run 1 mile uses Supabase Auth, private run sessions, server-side GPS distance recalculation, and a private run history. Configure the Supabase URL and public anon key before using it; without those settings, the app explains the setup and does not create a demo result.</p>
        <p>GPS points are held in memory and sent only for validation, then discarded. Accelerometer and gyroscope summaries are client-reported, so this browser check is not cryptographic proof that a person ran. The other Phase 1 pages and Explore sample boards remain demo content.</p>
      </div>
    </section>
  </>
}
