import { useAppContext } from '../context/AppContext'
import { cityTime, formatTime, utcOffsetString } from '../lib/timeUtils'

export function SchedulerPanel() {
  const { state, dispatch } = useAppContext()
  const { schedulerCities, referenceTime } = state
  const canOpen = schedulerCities.length >= 2

  return (
    <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Sub-header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: '#94a3b8' }}>
          {schedulerCities.length} {schedulerCities.length === 1 ? 'city' : 'cities'} selected
        </span>
        {schedulerCities.length > 0 && (
          <button
            onClick={() => dispatch({ type: 'CLEAR_SCHEDULER' })}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 11,
              color: '#94a3b8',
              cursor: 'pointer',
              padding: 0,
              transition: 'color 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
            onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
          >
            Clear all
          </button>
        )}
      </div>

      {/* Empty state */}
      {schedulerCities.length === 0 && (
        <p style={{ fontSize: 12, color: '#cbd5e1', fontStyle: 'italic', margin: 0 }}>
          Click a city pin → "Add to Scheduler" to start.
        </p>
      )}

      {/* City chips */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {schedulerCities.map(city => {
          const dt = cityTime(referenceTime, city)
          return (
            <div
              key={city.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(255,255,255,0.7)',
                border: '1px solid rgba(226,232,240,0.8)',
                borderRadius: 10,
                padding: '6px 10px',
              }}
            >
              {/* City name */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#0f172a' }}>
                  {city.name}
                </span>
                <span style={{ marginLeft: 5, fontSize: 10, color: '#94a3b8' }}>{city.country}</span>
              </div>

              {/* Time + offset */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                <span style={{
                  fontSize: 12, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace',
                  color: '#3b82f6', fontVariantNumeric: 'tabular-nums',
                }}>
                  {formatTime(dt)}
                </span>
                <span style={{ fontSize: 10, color: '#cbd5e1' }}>{utcOffsetString(dt)}</span>
                <button
                  onClick={() => dispatch({ type: 'REMOVE_FROM_SCHEDULER', payload: city.id })}
                  title="Remove"
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 15, color: '#cbd5e1', lineHeight: 1, padding: '0 0 0 2px',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#cbd5e1')}
                >
                  ×
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* CTA */}
      <button
        onClick={() => dispatch({ type: 'OPEN_PLANNER' })}
        disabled={!canOpen}
        style={{
          width: '100%',
          padding: '9px 0',
          borderRadius: 12,
          border: 'none',
          fontSize: 13,
          fontWeight: 700,
          cursor: canOpen ? 'pointer' : 'not-allowed',
          background: canOpen
            ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
            : 'rgba(148,163,184,0.15)',
          color: canOpen ? '#fff' : '#94a3b8',
          boxShadow: canOpen ? '0 4px 14px rgba(59,130,246,0.35)' : 'none',
          transition: 'opacity 0.15s, box-shadow 0.15s',
          letterSpacing: '-0.01em',
        }}
        onMouseEnter={e => { if (canOpen) e.currentTarget.style.opacity = '0.9' }}
        onMouseLeave={e => { if (canOpen) e.currentTarget.style.opacity = '1' }}
      >
        {canOpen ? 'Find Best Meeting Time →' : 'Add 2+ cities to plan'}
      </button>
    </div>
  )
}
