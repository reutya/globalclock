import { useMemo } from 'react'
import { Polygon } from 'react-leaflet'
import { useAppContext } from '../context/AppContext'
import { getNightPolygon } from '../lib/solar'

export function DayNightOverlay() {
  const { state } = useAppContext()

  // Re-compute only when the reference minute changes — the terminator
  // moves ~0.25° per minute, so per-second updates are unnecessary.
  const minuteKey = state.referenceTime.toFormat('yyyyMMddHHmm')
  const positions = useMemo(
    () => getNightPolygon(state.referenceTime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [minuteKey]
  )

  return (
    <Polygon
      positions={positions as [number, number][]}
      pathOptions={{
        stroke:      false,          // no border line on the terminator
        fillColor:   '#1e3a8a',      // deep navy — clearly dark on the light map
        fillOpacity: 0.38,
      }}
      interactive={false}
    />
  )
}
