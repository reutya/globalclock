import { Popup } from 'react-leaflet'
import { City } from '../types'
import { useAppContext } from '../context/AppContext'
import { cityTime, formatTime, formatDate, utcOffsetString, isWorkHours } from '../lib/timeUtils'

export function CityPopover({ city }: { city: City }) {
  const { state, dispatch } = useAppContext()
  const dt           = cityTime(state.referenceTime, city)
  const open         = isWorkHours(dt)
  const inScheduler  = state.schedulerCities.some(c => c.id === city.id)

  return (
    <Popup minWidth={180}>
      <div style={{ padding: '14px 16px', fontFamily: "'Inter', system-ui, sans-serif" }}>

        {/* City name */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{city.name}</span>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>{city.country}</span>
        </div>

        {/* Time */}
        <div style={{
          fontSize: 28, fontWeight: 800, color: '#3b82f6',
          fontFamily: "'JetBrains Mono', monospace", letterSpacing: '-0.03em',
          fontVariantNumeric: 'tabular-nums', lineHeight: 1,
        }}>
          {formatTime(dt)}
        </div>

        {/* Date + offset */}
        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
          {formatDate(dt)} · {utcOffsetString(dt)}
        </div>

        {/* Open/closed pill */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          marginTop: 8, padding: '3px 8px', borderRadius: 20,
          background: open ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
          border: `1px solid ${open ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)'}`,
          fontSize: 11, fontWeight: 600,
          color: open ? '#059669' : '#d97706',
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: open ? '#10b981' : '#f59e0b',
            display: 'inline-block', flexShrink: 0,
          }}/>
          {open ? 'Open (09–19)' : 'Outside hours'}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
          <button
            onClick={() => dispatch({ type: 'ADD_TO_SCHEDULER', payload: city })}
            disabled={inScheduler}
            style={{
              padding: '6px 12px', borderRadius: 9, border: 'none',
              background: inScheduler
                ? 'rgba(148,163,184,0.12)'
                : 'linear-gradient(135deg,#3b82f6,#2563eb)',
              color: inScheduler ? '#94a3b8' : '#fff',
              fontSize: 12, fontWeight: 600,
              cursor: inScheduler ? 'default' : 'pointer',
              boxShadow: inScheduler ? 'none' : '0 2px 8px rgba(59,130,246,0.3)',
            }}
          >
            {inScheduler ? '✓ In Scheduler' : '+ Add to Scheduler'}
          </button>

          <button
            onClick={() => dispatch({ type: 'REMOVE_CITY', payload: city.id })}
            style={{
              padding: '5px 12px', borderRadius: 9,
              border: '1px solid rgba(148,163,184,0.3)',
              background: 'transparent',
              color: '#94a3b8', fontSize: 11, fontWeight: 500, cursor: 'pointer',
              transition: 'color 0.15s, border-color 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.color = '#ef4444'
              e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = '#94a3b8'
              e.currentTarget.style.borderColor = 'rgba(148,163,184,0.3)'
            }}
          >
            Remove pin
          </button>
        </div>
      </div>
    </Popup>
  )
}
