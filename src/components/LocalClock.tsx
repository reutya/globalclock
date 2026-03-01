import { useAppContext } from '../context/AppContext'
import { cityTime, formatTimeFull, formatDateFull, utcOffsetString } from '../lib/timeUtils'

export function LocalClock() {
  const { state } = useAppContext()
  const dt = cityTime(state.referenceTime, state.localCity)

  return (
    <div style={{ textAlign: 'center', userSelect: 'none', paddingBottom: 4 }}>
      {/* Time */}
      <div
        style={{
          fontSize: 42,
          fontWeight: 800,
          fontFamily: 'JetBrains Mono, Fira Mono, monospace',
          letterSpacing: '-0.03em',
          fontVariantNumeric: 'tabular-nums',
          background: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 60%, #60a5fa 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          lineHeight: 1.1,
        }}
      >
        {formatTimeFull(dt)}
      </div>

      {/* Date */}
      <div style={{ marginTop: 6, fontSize: 13, color: '#475569', fontWeight: 500 }}>
        {formatDateFull(dt)}
      </div>

      {/* City + offset */}
      <div
        style={{
          marginTop: 5,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'rgba(59,130,246,0.08)',
          border: '1px solid rgba(59,130,246,0.15)',
          borderRadius: 20,
          padding: '3px 10px',
          fontSize: 11,
          color: '#64748b',
          fontWeight: 500,
        }}
      >
        <span
          style={{
            display: 'inline-block',
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 4px #10b981',
            flexShrink: 0,
          }}
        />
        {state.localCity.name} · {state.localCity.country} · {utcOffsetString(dt)}
      </div>
    </div>
  )
}
