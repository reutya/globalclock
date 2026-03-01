import { DateTime } from 'luxon'
import { City } from '../types'

function cityLines(utcStart: DateTime, utcEnd: DateTime, cities: City[]): string {
  return cities
    .map(c => {
      const cs = utcStart.setZone(c.tz)
      const ce = utcEnd.setZone(c.tz)
      return `${c.name}: ${cs.toFormat('h:mm a')} – ${ce.toFormat('h:mm a')}`
    })
    .join('\n')
}

// ─── Google Calendar ───────────────────────────────────────────────────────
export function buildGoogleCalendarUrl(
  utcStart: DateTime,
  utcEnd: DateTime,
  cities: City[]
): string {
  const fmt = (dt: DateTime) => dt.toUTC().toFormat("yyyyMMdd'T'HHmmss'Z'")
  const dates = `${fmt(utcStart)}/${fmt(utcEnd)}`
  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&dates=${dates}` +
    `&text=${encodeURIComponent('Global Meeting')}` +
    `&details=${encodeURIComponent(cityLines(utcStart, utcEnd, cities))}`
  )
}

// ─── Outlook Web (outlook.live.com / Microsoft 365) ───────────────────────
export function buildOutlookUrl(
  utcStart: DateTime,
  utcEnd: DateTime,
  cities: City[]
): string {
  // Outlook accepts ISO-8601 strings in UTC
  const start = utcStart.toUTC().toISO()!
  const end   = utcEnd.toUTC().toISO()!
  return (
    'https://outlook.live.com/calendar/0/addevent' +
    `?subject=${encodeURIComponent('Global Meeting')}` +
    `&startdt=${encodeURIComponent(start)}` +
    `&enddt=${encodeURIComponent(end)}` +
    `&body=${encodeURIComponent(cityLines(utcStart, utcEnd, cities))}`
  )
}
