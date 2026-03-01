import React, { createContext, useContext, useReducer, Dispatch } from 'react'
import { DateTime } from 'luxon'
import { AppState, AppAction, City } from '../types'
import { seedCities } from '../data/seedCities'

function detectLocalCity(): City {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  const match = seedCities.find((c) => c.tz === tz)
  return match ?? seedCities[0] // default to UTC
}

const initialLocalCity = detectLocalCity()

const initialState: AppState = {
  referenceTime: DateTime.utc(),
  isLive: true,
  localCity: initialLocalCity,
  mapCities: seedCities,
  schedulerCities: [],
  meetingPlannerOpen: false,
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'TICK':
      return state.isLive ? { ...state, referenceTime: action.payload } : state

    case 'SCRUB':
      return { ...state, referenceTime: action.payload, isLive: false }

    case 'SET_LIVE':
      return {
        ...state,
        isLive: action.payload,
        referenceTime: action.payload ? DateTime.utc() : state.referenceTime,
      }

    case 'ADD_CITY': {
      const exists = state.mapCities.some((c) => c.id === action.payload.id)
      if (exists) return state
      return { ...state, mapCities: [...state.mapCities, action.payload] }
    }

    case 'REMOVE_CITY': {
      return {
        ...state,
        mapCities: state.mapCities.filter((c) => c.id !== action.payload),
        schedulerCities: state.schedulerCities.filter((c) => c.id !== action.payload),
      }
    }

    case 'ADD_TO_SCHEDULER': {
      const exists = state.schedulerCities.some((c) => c.id === action.payload.id)
      if (exists) return state
      return {
        ...state,
        schedulerCities: [...state.schedulerCities, action.payload],
      }
    }

    case 'REMOVE_FROM_SCHEDULER':
      return {
        ...state,
        schedulerCities: state.schedulerCities.filter((c) => c.id !== action.payload),
      }

    case 'CLEAR_SCHEDULER':
      return { ...state, schedulerCities: [] }

    case 'OPEN_PLANNER':
      return { ...state, meetingPlannerOpen: true }

    case 'CLOSE_PLANNER':
      return { ...state, meetingPlannerOpen: false }

    case 'SET_LOCAL_CITY':
      return { ...state, localCity: action.payload }

    default:
      return state
  }
}

interface AppContextValue {
  state: AppState
  dispatch: Dispatch<AppAction>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within AppProvider')
  return ctx
}
