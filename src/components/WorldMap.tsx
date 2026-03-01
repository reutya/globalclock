import { useState, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, ZoomControl, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAppContext } from '../context/AppContext'
import { buildPinHtml } from './CityPin'
import { CityPopover } from './CityPopover'
import { DayNightOverlay } from './DayNightOverlay'
import { searchableCities } from '../data/searchableCities'

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Pin dimensions: ~120px wide × 68px tall (dot + name + time, no box)
// iconAnchor = [60, 0] → top-centre of the label sits on the coordinate,
// so the dot floats right above the city point.
const ICON_W = 120
const ICON_H = 68
const ANCHOR_X = ICON_W / 2
const ANCHOR_Y = 0

// ─── Zoom-aware city pins ──────────────────────────────────────────────────
// Must live inside MapContainer so we can call useMap() / useMapEvents().
function CityMarkers() {
  const map = useMap()
  const [zoom, setZoom] = useState(map.getZoom())
  // Use bbox string as a cheap stable key for memo re-computation.
  const [boundsKey, setBoundsKey] = useState(() => map.getBounds().toBBoxString())

  useMapEvents({
    zoomend: () => {
      setZoom(map.getZoom())
      setBoundsKey(map.getBounds().toBBoxString())
    },
    moveend: () => setBoundsKey(map.getBounds().toBBoxString()),
  })

  const { state } = useAppContext()
  const { mapCities, referenceTime, localCity, schedulerCities } = state

  // Extra cities from the searchable pool, added gradually as you zoom in —
  // matching Google Maps' sparse-to-dense progression:
  //   zoom < 5  → 0   (only the pinned seed cities are visible)
  //   zoom 5    → 15  (a handful of regional cities appear)
  //   zoom 6    → 40
  //   zoom 7    → 100
  //   zoom 8+   → all that fit inside the current viewport
  const extraCities = useMemo(() => {
    if (zoom < 5) return []
    const bounds = map.getBounds()
    const limit = zoom < 6 ? 15 : zoom < 7 ? 40 : zoom < 8 ? 100 : searchableCities.length
    const pinnedNames = new Set(mapCities.map(c => c.name.toLowerCase()))
    return searchableCities
      .filter(c => !pinnedNames.has(c.name.toLowerCase()) && bounds.contains([c.lat, c.lng]))
      .slice(0, limit)
  // boundsKey ensures re-run on every pan/zoom even though 'bounds' is mutable
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, boundsKey, mapCities])

  const allCities = useMemo(
    () => [...mapCities, ...extraCities],
    [mapCities, extraCities]
  )

  return (
    <>
      {allCities.map(city => {
        const selected = schedulerCities.some(c => c.id === city.id)
        const icon = L.divIcon({
          html: buildPinHtml(city, referenceTime, localCity, selected),
          className: '',
          iconSize:   [ICON_W, ICON_H],
          iconAnchor: [ANCHOR_X, ANCHOR_Y],
        })
        return (
          <Marker key={city.id} position={[city.lat, city.lng]} icon={icon}>
            <CityPopover city={city} />
          </Marker>
        )
      })}
    </>
  )
}

// ─── Map shell ────────────────────────────────────────────────────────────
export function WorldMap() {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={3}
      minZoom={2}
      maxBounds={[[-90, -200], [90, 200]]}
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}        // we add our own below at bottomleft
      attributionControl={false} // hide the OSM / CARTO attribution bar
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={19}
      />

      <ZoomControl position="bottomright" />

      <DayNightOverlay />

      <CityMarkers />
    </MapContainer>
  )
}
