import { DateTime } from 'luxon'

const D2R = Math.PI / 180
const R2D = 180 / Math.PI

// ─── Subsolar point ────────────────────────────────────────────────────────
// Returns the geographic point on Earth directly below the sun (lat/lng in °).
function sunPosition(utc: DateTime): { lat: number; lng: number } {
  const jd = utc.toJSDate().getTime() / 86400000 + 2440587.5
  const n  = jd - 2451545.0

  // Solar mean longitude & mean anomaly (degrees)
  const L      = (280.46 + 0.9856474 * n) % 360
  const gRad   = ((357.528 + 0.9856003 * n) % 360) * D2R

  // Ecliptic longitude (degrees → radians)
  const lambdaRad = (L + 1.915 * Math.sin(gRad) + 0.02 * Math.sin(2 * gRad)) * D2R

  // Obliquity of ecliptic (radians)
  const epsilonRad = (23.439 - 0.0000004 * n) * D2R

  // Declination = sub-solar latitude
  const decRad = Math.asin(Math.sin(epsilonRad) * Math.sin(lambdaRad))
  const dec    = decRad * R2D

  // Right ascension (hours)
  const ra = (Math.atan2(
    Math.cos(epsilonRad) * Math.sin(lambdaRad),
    Math.cos(lambdaRad)
  ) * R2D / 15 + 24) % 24

  // Greenwich Mean Sidereal Time (hours)
  const GMST = (6.697375 + 0.0657098242 * n
    + utc.hour + utc.minute / 60 + utc.second / 3600) % 24

  // Sub-solar longitude
  const lng = ((ra - GMST) * 15 + 540) % 360 - 180

  return { lat: dec, lng }
}

// ─── Night-side polygon ────────────────────────────────────────────────────
//
// Algorithm (same as the Leaflet.Terminator plugin):
//   At each longitude λ the terminator latitude satisfies
//     sin(δ)·sin(φ) + cos(δ)·cos(φ)·cos(λ − λ☉) = 0
//   ⟹ φ = atan( −cos(H) / tan(δ) )   where H = λ − λ☉
//
// We sweep λ from −180→+180, building the terminator as an open curve,
// then close the polygon over the night pole (south pole when δ > 0,
// north pole when δ < 0).
//
export function getNightPolygon(utc: DateTime): [number, number][] {
  const { lat: sunLat, lng: sunLng } = sunPosition(utc)

  // Guard against equinox singularity (tan δ → 0).
  // At true equinox the terminator is a meridian; a tiny offset keeps the
  // formula numerically stable and the visual error is < 1 km.
  const MIN_TAN  = 0.0017          // ≈ 0.1° declination
  const tanDelta = Math.abs(Math.tan(sunLat * D2R)) < MIN_TAN
    ? (sunLat >= 0 ? MIN_TAN : -MIN_TAN)
    : Math.tan(sunLat * D2R)

  // One terminator point per degree of longitude (361 points, −180 to +180)
  const terminator: [number, number][] = []
  for (let lng = -180; lng <= 180; lng++) {
    const H   = (lng - sunLng) * D2R
    const lat = Math.atan(-Math.cos(H) / tanDelta) * R2D
    terminator.push([lat, lng])
  }

  // Which pole is in night?
  //   δ > 0 (northern summer) → south pole is dark
  //   δ < 0 (southern summer) → north pole is dark
  const nightPoleLat = sunLat >= 0 ? -90 : 90

  // Build the closed polygon:
  //   curve left → right, drop to night pole, span across, come back up.
  return [
    ...terminator,                // terminator from lng=−180 to lng=+180
    [nightPoleLat,  180],         // drop/rise to night pole at right edge
    [nightPoleLat, -180],         // span across the night pole
    terminator[0],                // close back to start of terminator
  ]
}
