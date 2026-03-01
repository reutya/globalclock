import { useMemo } from 'react'
import { DateTime } from 'luxon'
import { useAppContext } from '../context/AppContext'
import { findBestMeetingWindows } from '../lib/scheduling'
import { MeetingWindow } from '../types'

export function useMeetingPlanner(
  baseDate: DateTime,
  durationMinutes: number
): {
  windows: MeetingWindow[]
  bestWindow: MeetingWindow | null
} {
  const { state } = useAppContext()
  const { schedulerCities } = state

  const windows = useMemo(() => {
    if (schedulerCities.length === 0) return []
    return findBestMeetingWindows(schedulerCities, baseDate, durationMinutes, 3)
  }, [schedulerCities, baseDate, durationMinutes])

  return {
    windows,
    bestWindow: windows[0] ?? null,
  }
}
