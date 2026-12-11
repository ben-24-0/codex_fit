import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, UserRoundPlus, X } from 'lucide-react'
import { Badge, Button, Dialog, PageIntro, PetMark } from '../components'
import { trainers, pets } from '../data'
import type { Trainer } from '../types'

type Tab = 'Leaderboards' | 'Friends' | 'Challenge requests'
type Request = { id: number; name: string; title: string; category: string; status: 'Incoming' | 'Outgoing & past'; detail: string; expired?: boolean }

export function CommunityPage() {
  const [tab, setTab] = useState<Tab>('Leaderboards')
  const [period, setPeriod] = useState('Weekly')
  const [category, setCategory] = useState('Overall')
  const [audience, setAudience] = useState('Friends')
  const [friends, setFriends] = useState(trainers.filter((trainer) => trainer.friend).map((trainer) => trainer.id))
  const [search, setSearch] = useState('')
  const [friendMessage, setFriendMessage] = useState('')
  const [reportMessage, setReportMessage] = useState('')
  const [requests, setRequests] = useState<Request[]>([
    { id: 1, name: 'Maya Chen', title: 'Logic warm-up', category: 'Cognitive', status: 'Incoming', detail: 'Solve one sequence in-app. A correct answer earns 70 verified points; self-reports do not count.' },
    { id: 2, name: 'Jordan Ellis', title: 'Logic warm-up', category: 'Cognitive', status: 'Outgoing & past', detail: 'Deadline passed. Demo request only.', expired: true },
  ])
  const [compare, setCompare] = useState<Trainer | null>(null)

  const list = useMemo(() => {
    let result = [...trainers]
    if (audience === 'Friends') result = result.filter((trainer) => friends.includes(trainer.id) || trainer.id === 'alex')
    if (category === 'Physical') result.sort((a, b) => b.physical - a.physical)
    else if (category === 'Cognitive') result.sort((a, b) => b.cognitive - a.cognitive)
    else result.sort((a, b) => b.score - a.score)
    if (period === 'Monthly') result = result.map((trainer) => ({ ...trainer, score: Math.round(trainer.score * 1.6) }))
    return result
  }, [audience, category, period, friends])

  const addFriend = () => {
    const found = trainers.find((trainer) => trainer.name.toLowerCase() === search.trim().toLowerCase() || trainer.id.toLowerCase() === search.trim().toLowerCase())
    if (!found) { setFriendMessage('No demo trainer matches that name. Try Maya Chen or Jordan Ellis.'); return }
    setFriends((current) => current.includes(found.id) ? current : [...current, found.id])
    setFriendMessage(`${found.name} was added to your local demo friends.`)
    setSearch('')
  }

  const respond = (id: number, accept: boolean) => {
    setRequests((current) => current.map((request) => request.id === id ? { ...request, status: 'Outgoing & past', detail: accept ? 'Accepted in this local demo. No one was notified.' : 'Declined in this local demo. No one was notified.', expired: true } : request))
    if (accept) setFriendMessage('Challenge accepted locally. No one was notified.')
  }

  const petFor = (trainer: Trainer) => pets.find((pet) => pet.id === trainer.petId) ?? pets[0]

  return <>
    <PageIntro eyebrow="Better together" title="Community">Friendly accountability, not a contest over who has the most free time.</PageIntro>
    <div className="tab-row" role="tablist" aria-label="Community view">{(['Leaderboards', 'Friends', 'Challenge requests'] as const).map((item) => <button key={item} role="tab" aria-selected={tab === item} className={tab === item ? 'tab-active' : ''} onClick={() => setTab(item)}>{item}</button>)}</div>

    {tab === 'Leaderboards' && <section className="card leaderboard-card">
      <div className="leaderboard-filters"><label>Period<select value={period} onChange={(event) => setPeriod(event.target.value)}><option>Weekly</option><option>Monthly</option></select></label><label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Overall</option><option>Physical</option><option>Cognitive</option></select></label><label>Audience<select value={audience} onChange={(event) => setAudience(event.target.value)}><option>Friends</option><option>Local community</option><option>Global</option></select></label></div>
      <p className="leaderboard-note">Demo rankings use verified points and difficulty. Pet rarity, attributes and self-reports do not determine rank.</p>
      <div className="leaderboard-list">{list.map((trainer, index) => <article key={trainer.id} className="leaderboard-row"><div className="rank-cell"><strong>{index + 1}</strong><span className={trainer.movement.startsWith('↑') ? 'movement-up' : trainer.movement.startsWith('↓') ? 'movement-down' : ''}>{trainer.movement.startsWith('↑') ? <ArrowUp size={13} /> : trainer.movement.startsWith('↓') ? <ArrowDown size={13} /> : null}{trainer.movement.replace(/[↑↓]/g, '').trim() || '—'}</span></div><div className="trainer-summary"><span className="avatar-initials">{trainer.name.split(' ').map((part) => part[0]).join('')}</span><PetMark pet={petFor(trainer)} /><div><strong>{trainer.name}</strong><p>{trainer.petName} · Lv {trainer.level}</p><Badge tone="rarity">{trainer.rarity}</Badge></div></div><div className="trainer-stats"><span>Physical <strong>{trainer.physical}/100</strong></span><span>Cognitive <strong>{trainer.cognitive}/100</strong></span></div><div className="trainer-score"><strong>{trainer.score}</strong><span>pts</span></div>{trainer.id !== 'alex' && <Button onClick={() => setCompare(trainer)}>Compare</Button>}</article>)}</div>
    </section>}

    {tab === 'Friends' && <section className="card friends-card"><div className="friends-search"><div><p className="eyebrow"><span />Find your people</p><h2>Friends</h2><p>Add by demo username or friend code. Changes stay in this browser session.</p></div><div className="add-friend-form"><label className="sr-only" htmlFor="friend-search">Username or friend code</label><input id="friend-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Enter demo username" /><Button variant="blue" onClick={addFriend}><UserRoundPlus size={15} />Add friend</Button></div></div><p className="form-note" role="status">{friendMessage}</p><div className="friend-list">{trainers.filter((trainer) => friends.includes(trainer.id)).map((trainer) => <article key={trainer.id} className="friend-row"><div className="trainer-summary"><span className="avatar-initials">{trainer.name.split(' ').map((part) => part[0]).join('')}</span><PetMark pet={petFor(trainer)} /><div><strong>{trainer.name}</strong><p>{trainer.petName} · Lv {trainer.level} · Rank #{trainers.findIndex((item) => item.id === trainer.id) + 1}</p></div></div><div><Badge tone="green">Friend</Badge>{trainer.id !== 'alex' && <button className="remove-button" onClick={() => setFriends((current) => current.filter((id) => id !== trainer.id))}><X size={13} />Remove</button>}</div></article>)}</div></section>}

    {tab === 'Challenge requests' && <section className="requests-grid"><div><p className="eyebrow"><span />Incoming</p>{requests.filter((request) => request.status === 'Incoming').map((request) => <article className="card request-card" key={request.id}><div className="request-byline"><strong>{request.name} · Incoming</strong><Badge tone="blue">{request.category}</Badge></div><h2>{request.title}</h2><p>{request.category} · Asynchronous · Due in 2 days.</p><p>{request.detail}</p><div className="request-actions"><Button variant="green" onClick={() => respond(request.id, true)}>Accept</Button><Button onClick={() => respond(request.id, false)}>Decline</Button><Button className="text-action" onClick={() => setReportMessage('Reporting is unavailable in this local demo. Nothing was sent.')}>Report</Button></div></article>)}</div><div><p className="eyebrow"><span />Outgoing &amp; past</p>{requests.filter((request) => request.status === 'Outgoing & past').map((request) => <article className="card request-card" key={request.id}><div className="request-byline"><strong>{request.name} · {request.expired ? 'Expired' : 'Pending'}</strong><Badge>{request.category}</Badge></div><h2>{request.title}</h2><p>{request.category} · Asynchronous · Deadline passed.</p><p>{request.detail}</p><Button className="text-action" onClick={() => setReportMessage('Reporting is unavailable in this local demo. Nothing was sent.')}>Report</Button></article>)}</div><p className="demo-caption requests-note" role="status">{reportMessage || 'All request actions are local demo states. No other user is notified.'}</p></section>}

    {compare && <Dialog title={`Compare with ${compare.name}`} onClose={() => setCompare(null)}><div className="compare-pets"><div><PetMark pet={petFor(compare)} large /><strong>{compare.petName} · Lv {compare.level}</strong><Badge tone="rarity">{compare.rarity}</Badge></div><div><PetMark pet={petFor(trainers[2])} large /><strong>Sprout · Lv 4</strong><Badge tone="rarity">Common</Badge></div></div><div className="compare-stats"><span>Physical attributes <b>{compare.physical} / 58</b></span><span>Cognitive attributes <b>{compare.cognitive} / 55</b></span><span>Verified score <b>{compare.score} pts</b></span></div><p className="muted">Companion attributes show in-app activity progress. Rarity does not affect rank.</p></Dialog>}
  </>
}
