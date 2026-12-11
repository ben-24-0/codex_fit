import { useMemo, useState, type FormEvent } from 'react'
import { CircleHelp, LocateFixed, MapPin, Navigation, Search } from 'lucide-react'
import { CircleMarker, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Badge, Button, PageIntro } from '../components'
import { boards, demoCenter, tasks } from '../data'
import type { Board, Category } from '../types'

type Center = { lat: number; lng: number; label: string }
const radiusOptions = [1, 2, 5]

function seededRandom(seed: number) {
  let value = seed | 0
  return () => {
    value += 0x6D2B79F5
    let next = value
    next = Math.imul(next ^ next >>> 15, next | 1)
    next ^= next + Math.imul(next ^ next >>> 7, next | 61)
    return ((next ^ next >>> 14) >>> 0) / 4294967296
  }
}

function samplePoint(center: Center, distanceMiles: number, bearing: number) {
  const earthRadiusMeters = 6_371_000
  const angularDistance = distanceMiles * 1609.344 / earthRadiusMeters
  const lat = center.lat * Math.PI / 180
  const lng = center.lng * Math.PI / 180
  const destinationLat = Math.asin(Math.sin(lat) * Math.cos(angularDistance) + Math.cos(lat) * Math.sin(angularDistance) * Math.cos(bearing))
  const destinationLng = lng + Math.atan2(Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(lat), Math.cos(angularDistance) - Math.sin(lat) * Math.sin(destinationLat))
  return { lat: destinationLat * 180 / Math.PI, lng: destinationLng * 180 / Math.PI }
}

function createSampleBoards(center: Center, radiusMiles: number): Board[] {
  const seed = (Math.floor(center.lat * 10_000) ^ Math.floor(center.lng * 10_000) ^ radiusMiles * 4099) | 0
  const random = seededRandom(seed)
  const samples: Array<Pick<Board, 'id' | 'name' | 'type' | 'count' | 'description' | 'taskIds'>> = [
    { id: 'sample-gym', name: 'Sample Gym Board', type: 'Gym', count: 1, description: 'A fictional demo location with a short running quest.', taskIds: ['run-one-mile'] },
    { id: 'sample-campus', name: 'Sample Campus Board', type: 'College', count: 1, description: 'A fictional demo location with a quick logic activity.', taskIds: ['logic'] },
    { id: 'sample-park', name: 'Sample Park Board', type: 'Park', count: 1, description: 'A fictional demo location with an easy walking activity.', taskIds: ['walk'] },
    { id: 'sample-mobility', name: 'Sample Movement Board', type: 'Gym', count: 1, description: 'A fictional demo location with a short mobility quest.', taskIds: ['mobility'] },
  ]
  return samples.map((board) => {
    const distance = radiusMiles * (0.2 + Math.sqrt(random()) * 0.72)
    const bearing = random() * Math.PI * 2
    return { ...board, ...samplePoint(center, distance, bearing) }
  })
}

function MapFocus({ center, radiusMiles }: { center: Center; radiusMiles: number }) {
  const map = useMap()
  const zoom = radiusMiles === 1 ? 14 : radiusMiles === 2 ? 13 : 12
  map.setView([center.lat, center.lng], zoom, { animate: false })
  return null
}

function pinIcon(type: Board['type']) {
  const initial = type === 'Gym' ? 'G' : type === 'College' ? 'C' : type === 'Mall' ? 'M' : 'P'
  return L.divIcon({ className: `leaflet-demo-pin leaflet-demo-pin-${type.toLowerCase()}`, html: `<span aria-hidden="true">${initial}</span>`, iconSize: [36, 42], iconAnchor: [18, 38] })
}

function distanceKm(from: Center, to: Board) {
  const earth = 6371
  const dLat = (to.lat - from.lat) * Math.PI / 180
  const dLng = (to.lng - from.lng) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(from.lat * Math.PI / 180) * Math.cos(to.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return earth * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function ExplorePage() {
  const [center, setCenter] = useState<Center>(demoCenter)
  const [myLocation, setMyLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('CUSAT and Lulu Mall are mapped nearby; the other quest boards are fictional demo locations.')
  const [filter, setFilter] = useState('All')
  const [taskType, setTaskType] = useState<'All' | Category>('All')
  const [radiusMiles, setRadiusMiles] = useState(5)
  const [selectedId, setSelectedId] = useState<string | null>(boards[0].id)
  const [view, setView] = useState<'Map' | 'List'>('Map')
  const [busy, setBusy] = useState(false)

  const nearbyBoards = useMemo(() => [...boards, ...createSampleBoards(center, radiusMiles)].filter((board) => {
    if (distanceKm(center, board) > radiusMiles * 1.609344) return false
    if (filter !== 'All' && board.type !== filter) return false
    if (taskType !== 'All') return board.taskIds.some((id) => tasks.find((task) => task.id === id)?.category === taskType)
    return true
  }), [center, filter, taskType, radiusMiles])
  const selected = nearbyBoards.find((board) => board.id === selectedId) ?? nearbyBoards[0]

  const locate = () => {
    if (!navigator.geolocation) { setStatus('Location is unavailable in this browser. Search for a sample area instead.'); return }
    setStatus('Requesting your location…')
    navigator.geolocation.getCurrentPosition((position) => {
      const result = { lat: position.coords.latitude, lng: position.coords.longitude }
      setMyLocation(result)
      setCenter({ ...result, label: 'Your current area' })
      setStatus('Your location is shown only in this tab and is not saved or shared.')
    }, (error) => {
      const message = error.code === error.PERMISSION_DENIED ? 'Location permission was not granted. Search for a sample area to explore instead.' : 'We could not determine your location. Search for a sample area to continue.'
      setStatus(message)
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 })
  }

  const searchArea = async (event: FormEvent) => {
    event.preventDefault()
    const term = query.trim()
    if (!term) return
    setBusy(true)
    setStatus('Searching OpenStreetMap for this area…')
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(term)}`
      const response = await fetch(url, { headers: { Accept: 'application/json' } })
      if (!response.ok) throw new Error('Search unavailable')
      const results = await response.json() as Array<{ lat: string; lon: string; display_name: string }>
      if (!results[0]) { setStatus('No matching area found. Try a nearby town or neighborhood.'); return }
      const next = { lat: Number(results[0].lat), lng: Number(results[0].lon), label: results[0].display_name.split(',').slice(0, 2).join(',') }
      setCenter(next)
      setMyLocation(null)
      setStatus(`Showing sample boards near ${next.label}. These are fictional demo locations.`)
    } catch {
      setStatus('Area search is unavailable right now. The Kochi sample area is still available.')
    } finally {
      setBusy(false)
    }
  }

  const currentTasks = selected ? selected.taskIds.map((id) => tasks.find((task) => task.id === id)).filter((task): task is NonNullable<typeof task> => Boolean(task) && (taskType === 'All' || task?.category === taskType)) : []
  const directions = selected ? `https://www.openstreetmap.org/directions?to=${selected.lat}%2C${selected.lng}` : 'https://www.openstreetmap.org/'

  return <>
    <PageIntro eyebrow="Local quests" title="Explore">Find a reason to get moving or thinking somewhere nearby.</PageIntro>
    <section className="card explore-filters">
      <form className="explore-search" onSubmit={searchArea}><label className="sr-only" htmlFor="area-search">Search demo area or board</label><Search size={17} /><input id="area-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search demo areas: Kochi or Edappally" /><Button variant="green" type="submit" disabled={busy}>{busy ? 'Searching…' : 'Search'}</Button><Button variant="green" type="button" onClick={locate}><LocateFixed size={16} />Use location</Button></form>
      <p className="location-note" role="status"><CircleHelp size={15} />{status}</p>
      <div className="explore-filter-row"><div className="filter-buttons" role="group" aria-label="Filter boards by place">{['All', 'Gym', 'College', 'Mall', 'Park'].map((item) => <button key={item} className={filter === item ? 'filter-active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item === 'Gym' ? 'Gyms' : item === 'College' ? 'Colleges' : item === 'Mall' ? 'Malls' : item === 'Park' ? 'Parks' : item}</button>)}</div><div className="filter-buttons" role="group" aria-label="Filter tasks by type">{(['All', 'Physical', 'Cognitive'] as const).map((item) => <button key={item} className={taskType === item ? 'filter-active' : ''} aria-pressed={taskType === item} onClick={() => setTaskType(item)}>{item}</button>)}</div><label className="within-filter"><span>Within</span><select aria-label="Search radius" value={radiusMiles} onChange={(event) => setRadiusMiles(Number(event.target.value))}>{radiusOptions.map((miles) => <option key={miles} value={miles}>{miles} mi</option>)}</select></label></div>
    </section>
    <div className="explore-mobile-toggle"><Button onClick={() => setView(view === 'Map' ? 'List' : 'Map')}>Show {view === 'Map' ? 'list' : 'map'}</Button></div>
    <div className={`explore-content explore-view-${view.toLowerCase()}`}>
      <section className="card map-card" aria-label="OpenStreetMap demo boards"><div className="map-label">OpenStreetMap · {center.label}</div><MapContainer center={[center.lat, center.lng]} zoom={12} scrollWheelZoom className="leaflet-map"><MapFocus center={center} radiusMiles={radiusMiles} /><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {myLocation && <CircleMarker center={[myLocation.lat, myLocation.lng]} radius={8} pathOptions={{ color: '#315cfe', fillColor: '#315cfe', fillOpacity: 0.8 }}><span className="sr-only">Your current location</span></CircleMarker>}
        {nearbyBoards.map((board) => <Marker key={board.id} position={[board.lat, board.lng]} icon={pinIcon(board.type)} eventHandlers={{ click: () => setSelectedId(board.id) }} title={`${board.name} · Demo board`} />)}
      </MapContainer><div className="map-legend"><span><i className="legend-gym">G</i>Gym</span><span><i className="legend-college">C</i>College</span><span><i className="legend-mall">M</i>Mall</span><span><i className="legend-park">P</i>Park</span><Badge tone="yellow">Demo boards</Badge></div></section>
      <aside className="card board-panel"><div className="board-panel-heading"><div><p className="eyebrow"><span />Sample locations</p><h2>Quest boards</h2></div><Badge>{nearbyBoards.length} boards</Badge></div>
        {selected && <><div className="selected-board"><div className={`board-icon board-icon-${selected.type.toLowerCase()}`}><MapPin size={18} /></div><div><Badge tone="yellow">Demo board · {selected.type}</Badge><h3>{selected.name}</h3><p>{selected.description}</p></div></div><p className="distance-note">{distanceKm(center, selected).toFixed(1)} km from {myLocation ? 'your current area' : 'map center'}</p><div className="board-task-list">{currentTasks.map((task) => <article key={task.id} className="board-task"><div><strong>{task.title}</strong><span>{task.category} · {task.level} · {task.duration} min</span></div><Badge tone={task.verification === 'App-verified' ? 'blue' : task.verification === 'Self-reported' ? 'yellow' : 'coral'}>{task.verification}</Badge></article>)}</div><div className="board-actions"><a className="button button-plain" href={directions} target="_blank" rel="noreferrer"><Navigation size={15} />Get directions</a><p>Opens OpenStreetMap. No route or travel time is calculated here.</p></div></>}
        {!selected && <div className="empty-state"><strong>No boards match</strong><p>Change a filter to see sample quest boards.</p></div>}
      </aside>
    </div>
  </>
}
