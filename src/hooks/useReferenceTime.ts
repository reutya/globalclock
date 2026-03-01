import { useEffect, useRef } from 'react'
import { DateTime } from 'luxon'
import { useAppContext } from '../context/AppContext'

export function useReferenceTime() {
  const { state, dispatch } = useAppContext()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (state.isLive) {
      intervalRef.current = setInterval(() => {
        dispatch({ type: 'TICK', payload: DateTime.utc() })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [state.isLive, dispatch])

  function scrub(newTime: DateTime) {
    dispatch({ type: 'SCRUB', payload: newTime })
  }

  function setLive() {
    dispatch({ type: 'SET_LIVE', payload: true })
  }

  function stepForward(minutes = 15) {
    dispatch({ type: 'SCRUB', payload: state.referenceTime.plus({ minutes }) })
  }

  function stepBack(minutes = 15) {
    dispatch({ type: 'SCRUB', payload: state.referenceTime.minus({ minutes }) })
  }

  return { referenceTime: state.referenceTime, isLive: state.isLive, scrub, setLive, stepForward, stepBack }
}
