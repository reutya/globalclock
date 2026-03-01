import { DateTime } from 'luxon'
import { useReferenceTime } from '../hooks/useReferenceTime'

const STEPS = 192
const MID   = 96

export function TimeScrubber() {
  const { referenceTime, isLive, scrub, setLive, stepForward, stepBack } = useReferenceTime()

  const realNow = DateTime.utc()
  const diffMinutes = referenceTime.diff(realNow, 'minutes').minutes
  const sliderValue = Math.max(0, Math.min(STEPS, Math.round(diffMinutes / 15) + MID))

  function handleSlider(e: React.ChangeEvent<HTMLInputElement>) {
    const offsetMinutes = (Number(e.target.value) - MID) * 15
    scrub(DateTime.utc().plus({ minutes: offsetMinutes }))
  }

  const offsetH = Math.round((diffMinutes / 60) * 10) / 10
  const offsetLabel = isLive
    ? 'Live'
    : offsetH === 0 ? '±0 h'
    : offsetH > 0   ? `+${offsetH} h`
    : `${offsetH} h`

  const btn: React.CSSProperties = {
    flex: 1,
    padding: '6px 0',
    borderRadius: 10,
    border: '1px solid rgba(148,163,184,0.25)',
    background: 'rgba(255,255,255,0.7)',
    color: '#475569',
    fontSize: 12,
    fontWeight: 600,
    fontFamily: 'JetBrains Mono, monospace',
    cursor: 'pointer',
    transition: 'background 0.15s, color 0.15s',
  }

  return (
    <div style={{ padding: '10px 14px' }}>
      {/* Offset badge */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            padding: '2px 10px',
            borderRadius: 20,
            background: isLive
              ? 'rgba(16,185,129,0.12)'
              : 'rgba(245,158,11,0.12)',
            color: isLive ? '#059669' : '#d97706',
            border: `1px solid ${isLive ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)'}`,
            fontFamily: 'JetBrains Mono, monospace',
          }}
        >
          {offsetLabel}
        </span>
      </div>

      {/* Slider */}
      <input
        type="range"
        min={0}
        max={STEPS}
        value={sliderValue}
        onChange={handleSlider}
        style={{ width: '100%' }}
      />

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
        <button style={btn} onClick={() => stepBack(15)}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,1)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.7)')}
        >
          −15m
        </button>

        <button
          onClick={setLive}
          style={{
            ...btn,
            flex: 1.2,
            background: isLive ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.7)',
            color: isLive ? '#059669' : '#475569',
            border: isLive
              ? '1px solid rgba(16,185,129,0.35)'
              : '1px solid rgba(148,163,184,0.25)',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = isLive ? 'rgba(16,185,129,0.18)' : 'rgba(255,255,255,1)')}
          onMouseLeave={e => (e.currentTarget.style.background = isLive ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.7)')}
        >
          {isLive ? '● LIVE' : 'LIVE'}
        </button>

        <button style={btn} onClick={() => stepForward(15)}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,1)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.7)')}
        >
          +15m
        </button>
      </div>
    </div>
  )
}
