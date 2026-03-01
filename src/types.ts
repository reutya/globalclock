import { DateTime } from 'luxon'

export interface City {
  id: string
  name: string
  country: string
  lat: number
  lng: number
  tz: string
}

export interface SchedulerCity extends City {
  addedAt: number
}

export interface MeetingWindow {
  utcStart: DateTime
  utcEnd: DateTime
  totalPenalty: number
  localTimes: { cityId: string; start: string; end: string; isOutsideHours: boolean }[]
}

export interface AppState {
  referenceTime: DateTime
  isLive: boolean
  localCity: City
  mapCities: City[]
  schedulerCities: City[]
  meetingPlannerOpen: boolean
}

export type AppAction =
  | { type: 'TICK'; payload: DateTime }
  | { type: 'SCRUB'; payload: DateTime }
  | { type: 'SET_LIVE'; payload: boolean }
  | { type: 'ADD_CITY'; payload: City }
  | { type: 'REMOVE_CITY'; payload: string }
  | { type: 'ADD_TO_SCHEDULER'; payload: City }
  | { type: 'REMOVE_FROM_SCHEDULER'; payload: string }
  | { type: 'CLEAR_SCHEDULER' }
  | { type: 'OPEN_PLANNER' }
  | { type: 'CLOSE_PLANNER' }
  | { type: 'SET_LOCAL_CITY'; payload: City }
