import { DateTime } from 'luxon'
import { City, MeetingWindow } from '../types'

const WORK_START = 9  // 9:00
const WORK_END = 19   // 19:00

// After-hours is acceptable; before-hours is worse (penalised 2×)
const PENALTY_AFTER_HOURS = 15
const PENALTY_BEFORE_HOURS = 30

function penaltyForCity(utcStart: DateTime, durationMinutes: number, city: City): number {
  const localStart = utcStart.setZone(city.tz)
  let penalty = 0

  // Check each 15-min segment of the meeting
  const segments = Math.ceil(durationMinutes / 15)
  for (let i = 0; i < segments; i++) {
    const segTime = localStart.plus({ minutes: i * 15 })
    const hour = segTime.hour + segTime.minute / 60
    if (hour < WORK_START) {
      penalty += PENALTY_BEFORE_HOURS  // before hours — worst
    } else if (hour >= WORK_END) {
      penalty += PENALTY_AFTER_HOURS   // after hours — acceptable
    }
  }
  return penalty
}

export function findBestMeetingWindows(
  cities: City[],
  baseDate: DateTime,
  durationMinutes: number,
  count = 3
): MeetingWindow[] {
  if (cities.length === 0) return []

  // Generate candidates: 48h window, 15-min steps
  const baseStart = baseDate.startOf('day').toUTC()
  const candidates: DateTime[] = []
  for (let i = 0; i < 192; i++) {
    candidates.push(baseStart.plus({ minutes: i * 15 }))
  }

  const scored = candidates.map((utcStart) => {
    const utcEnd = utcStart.plus({ minutes: durationMinutes })
    let totalPenalty = 0

    const localTimes = cities.map((city) => {
      const p = penaltyForCity(utcStart, durationMinutes, city)
      totalPenalty += p
      const localStart = utcStart.setZone(city.tz)
      const localEnd = utcEnd.setZone(city.tz)
      return {
        cityId: city.id,
        start: localStart.toFormat('h:mm a'),
        end: localEnd.toFormat('h:mm a'),
        isOutsideHours: p > 0,
      }
    })

    return { utcStart, utcEnd, totalPenalty, localTimes }
  })

  // Sort by penalty, then by average proximity to midday across all cities
  const avgDistFromNoon = (utcStart: DateTime) =>
    cities.reduce((sum, city) => {
      const local = utcStart.setZone(city.tz)
      return sum + Math.abs(local.hour + local.minute / 60 - 13)
    }, 0) / cities.length

  scored.sort((a, b) => {
    if (a.totalPenalty !== b.totalPenalty) return a.totalPenalty - b.totalPenalty
    return avgDistFromNoon(a.utcStart) - avgDistFromNoon(b.utcStart)
  })

  return scored.slice(0, count)
}
