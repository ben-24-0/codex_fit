import { useEffect } from 'react'
import { CircleMarker, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet'
import type { GpsSample, GpsTrack } from './gps-distance'
import { TARGET_DISTANCE_METERS } from './gps-distance'
import { demoCenter } from '../../data'

type Point = [number, number]

function routeSegments(samples: GpsSample[]): Point[][] {
  const segments: Point[][] = []
  let segment: Point[] = []
  for (const sample of samples) {
    if (sample.break_before && segment.length) {
      segments.push(segment)
      segment = []
    }
    segment.push([sample.latitude, sample.longitude])
  }
  if (segment.length) segments.push(segment)
  return segments
}

function FollowLatestFix({ samples }: { samples: GpsSample[] }) {
  const map = useMap()
  const last = samples.at(-1)
  useEffect(() => {
    if (last) map.panTo([last.latitude, last.longitude], { animate: true, duration: 0.35 })
  }, [map, last?.latitude, last?.longitude])
  return null
}

export function RunTrackMap({ track }: { track: GpsTrack }) {
  const segments = routeSegments(track.samples)
  const first = track.samples[0]
  const last = track.samples.at(-1)
  const miles = track.distanceMeters / TARGET_DISTANCE_METERS

  return <section className="card run-map-card" aria-label="Live running route map">
    <div className="run-map-heading">
      <div><p className="eyebrow"><span />Live route</p><h2>{last ? `${miles.toFixed(2)} mi recorded` : 'Your route will appear here'}</h2></div>
      <span className="run-map-origin">{last ? 'Following GPS' : 'CUSAT · Kochi preview'}</span>
    </div>
    <div className="run-map-frame">
      <MapContainer center={[demoCenter.lat, demoCenter.lng]} zoom={16} scrollWheelZoom={false} className="run-track-map">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FollowLatestFix samples={track.samples} />
        {segments.filter((segment) => segment.length > 1).map((segment, index) => <Polyline key={`edge-${index}`} positions={segment} pathOptions={{ color: '#171717', weight: 8, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }} />)}
        {segments.filter((segment) => segment.length > 1).map((segment, index) => <Polyline key={`route-${index}`} positions={segment} pathOptions={{ color: '#a8ec45', weight: 5, opacity: 1, lineCap: 'round', lineJoin: 'round' }} />)}
        {first && <CircleMarker center={[first.latitude, first.longitude]} radius={7} pathOptions={{ color: '#171717', weight: 3, fillColor: '#fff', fillOpacity: 1 }} />}
        {last && <CircleMarker center={[last.latitude, last.longitude]} radius={8} pathOptions={{ color: '#171717', weight: 3, fillColor: '#a8ec45', fillOpacity: 1 }} />}
      </MapContainer>
      <span className="run-map-label">{last ? 'GPS route · on this device' : 'Map preview · CUSAT'}</span>
    </div>
    <p className="run-map-caption">{last ? 'The lime line follows accepted GPS fixes; gaps are left open instead of drawing a straight shortcut.' : 'The map recenters on your real GPS route after the run starts. No sample route is shown.'} Map tiles are provided by OpenStreetMap, which receives the requested map area.</p>
  </section>
}
