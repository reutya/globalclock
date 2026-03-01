import { DateTime } from 'luxon'
import { City } from '../types'

export function cityTime(refUtc: DateTime, city: City): DateTime {
  return refUtc.setZone(city.tz)
}

export function formatTime(dt: DateTime): string {
  return dt.toFormat('HH:mm')
}

export function formatTimeFull(dt: DateTime): string {
  return dt.toFormat('HH:mm:ss')
}

export function formatDate(dt: DateTime): string {
  return dt.toFormat('MMM d')
}

export function formatDateFull(dt: DateTime): string {
  return dt.toFormat('cccc, MMMM d, yyyy')
}

export function utcOffsetString(dt: DateTime): string {
  const offset = dt.offset
  const sign = offset >= 0 ? '+' : '-'
  const abs = Math.abs(offset)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return m === 0 ? `UTC${sign}${h}` : `UTC${sign}${h}:${String(m).padStart(2, '0')}`
}

export function isWorkHours(dt: DateTime): boolean {
  const hour = dt.hour
  return hour >= 9 && hour < 19
}

export function isSameDay(a: DateTime, b: DateTime, tz: string): boolean {
  return a.setZone(tz).toISODate() === b.setZone(tz).toISODate()
}

export function scrubToStep(dt: DateTime, stepMinutes = 15): DateTime {
  const mins = dt.minute
  const rounded = Math.round(mins / stepMinutes) * stepMinutes
  return dt.set({ minute: rounded, second: 0, millisecond: 0 })
}

export function clampScrub(base: DateTime, target: DateTime): DateTime {
  const diffH = target.diff(base, 'hours').hours
  if (diffH < -24) return base.minus({ hours: 24 })
  if (diffH > 24) return base.plus({ hours: 24 })
  return target
}
