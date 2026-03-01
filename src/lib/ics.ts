import { DateTime } from 'luxon'
import { City } from '../types'

function icsDateTime(dt: DateTime): string {
  // Format: YYYYMMDDTHHMMSSZ (UTC)
  return dt.toUTC().toFormat("yyyyMMdd'T'HHmmss'Z'")
}

function icsLocalDateTime(dt: DateTime): string {
  return dt.toFormat("yyyyMMdd'T'HHmmss")
}

function escape(s: string): string {
  return s.replace(/[,;\\]/g, '\\$&').replace(/\n/g, '\\n')
}

export function buildICS(
  utcStart: DateTime,
  utcEnd: DateTime,
  cities: City[],
  localTz: string
): string {
  const localStart = utcStart.setZone(localTz)
  const localEnd = utcEnd.setZone(localTz)

  const uid = `globalclock-${Date.now()}@globalclock.app`
  const now = icsDateTime(DateTime.utc())

  const description = cities
    .map((c) => {
      const cs = utcStart.setZone(c.tz)
      const ce = utcEnd.setZone(c.tz)
      return `${c.name} (${c.country}): ${cs.toFormat('h:mm a')} – ${ce.toFormat('h:mm a')}`
    })
    .join('\\n')

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GlobalClock//GlobalClock//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=${escape(localTz)}:${icsLocalDateTime(localStart)}`,
    `DTEND;TZID=${escape(localTz)}:${icsLocalDateTime(localEnd)}`,
    `SUMMARY:Global Meeting`,
    `DESCRIPTION:${escape(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  return lines.join('\r\n')
}

export function downloadICS(icsContent: string, filename = 'meeting.ics'): void {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
