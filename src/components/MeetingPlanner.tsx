import { useState, useRef, useCallback, useEffect } from 'react'
import { DateTime } from 'luxon'
import { useAppContext } from '../context/AppContext'
import { useMeetingPlanner } from '../hooks/useMeetingPlanner'
import { TimelineRow } from './TimelineRow'
import { CalendarExport } from './CalendarExport'
import { cityTime, isWorkHours } from '../lib/timeUtils'

const DURATION_OPTIONS = [
  { label: '15m', value: 15 },
  { label: '30m', value: 30 },
  { label: '45m', value: 45 },
  { label: '1h',  value: 60 },
  { label: '1.5h',value: 90 },
  { label: '2h',  value: 120 },
  { label: '3h',  value: 180 },
]

export function MeetingPlanner() {
  const { state, dispatch } = useAppContext()
  const { schedulerCities, referenceTime } = state

  const today = referenceTime.setZone(state.localCity.tz).toISODate() ?? ''
  const [dateStr,         setDateStr]         = useState(today)
  const [durationMinutes, setDurationMinutes] = useState(60)
  const [dragOffsetHours, setDragOffsetHours] = useState(0)

  const baseDate     = DateTime.fromISO(dateStr, { zone: state.localCity.tz })
  const { bestWindow } = useMeetingPlanner(baseDate, durationMinutes)

  const suggestedStart  = bestWindow?.utcStart ?? baseDate.toUTC()
  const effectiveStart  = suggestedStart.plus({ hours: dragOffsetHours })
  const effectiveEnd    = effectiveStart.plus({ minutes: durationMinutes })

  /* drag */
  const dragX0        = useRef<number | null>(null)
  const dragOffset0   = useRef(0)
  const trackW        = useRef(0)

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragX0.current       = e.clientX
    dragOffset0.current  = dragOffsetHours
    trackW.current       = (e.currentTarget.parentElement?.getBoundingClientRect().width) ?? 600
  }, [dragOffsetHours])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (dragX0.current === null) return
      const dx = e.clientX - dragX0.current
      const raw = dragOffset0.current + dx * 24 / trackW.current
      const snapped = Math.round(raw * 4) / 4   // snap to nearest 15 min
      setDragOffsetHours(Math.max(-12, Math.min(12, snapped)))
    }
    const onUp = () => { dragX0.current = null }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup',   onUp)
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp) }
  }, [])

  const outsideCities = schedulerCities.filter(c => !isWorkHours(cityTime(effectiveStart, c)))
  const allGood       = outsideCities.length === 0

  return (
    /* ── Overlay ── */
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(15,23,42,0.35)',
      backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
      padding: 20,
    }}>

      {/* ── Modal ── */}
      <div style={{
        width: '100%', maxWidth: 820, maxHeight: '92vh',
        display: 'flex', flexDirection: 'column',
        background: 'rgba(255,255,255,0.94)',
        backdropFilter: 'blur(32px) saturate(200%)',
        WebkitBackdropFilter: 'blur(32px) saturate(200%)',
        border: '1px solid rgba(226,232,240,0.9)',
        borderRadius: 22,
        boxShadow: '0 32px 80px rgba(100,116,139,0.22), inset 0 1px 0 rgba(255,255,255,1)',
        overflow: 'hidden',
      }}>

        {/* ── Header ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 26px 16px',
          borderBottom: '1px solid rgba(226,232,240,0.6)',
          background: 'linear-gradient(180deg,rgba(239,246,255,0.7) 0%,rgba(255,255,255,0) 100%)',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Status dot */}
              <div style={{
                width: 9, height: 9, borderRadius: '50%',
                background: allGood ? '#10b981' : '#f59e0b',
                boxShadow: `0 0 6px ${allGood ? '#10b981' : '#f59e0b'}`,
              }}/>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                Meeting Planner
              </h2>
            </div>
            <p style={{ margin: '4px 0 0 19px', fontSize: 11, color: '#94a3b8' }}>
              Drag the highlight · local times shown per city
            </p>
          </div>

          {/* Close */}
          <button
            onClick={() => dispatch({ type: 'CLOSE_PLANNER' })}
            style={{
              width: 34, height: 34, borderRadius: 10,
              border: '1px solid rgba(148,163,184,0.25)',
              background: 'rgba(248,250,252,0.8)',
              color: '#94a3b8', fontSize: 18, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s, color 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#475569' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(248,250,252,0.8)'; e.currentTarget.style.color = '#94a3b8' }}
          >
            ✕
          </button>
        </div>

        {/* ── Controls bar ── */}
        <div style={{
          display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap',
          padding: '14px 26px', borderBottom: '1px solid rgba(226,232,240,0.6)',
          background: 'rgba(248,250,252,0.5)',
        }}>
          {/* Date */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Date
            </label>
            <input
              type="date"
              value={dateStr}
              onChange={e => { setDateStr(e.target.value); setDragOffsetHours(0) }}
              style={{
                background: 'rgba(255,255,255,0.9)',
                border: '1px solid rgba(148,163,184,0.3)',
                borderRadius: 10, padding: '7px 12px',
                fontSize: 13, color: '#0f172a', outline: 'none', cursor: 'pointer',
              }}
            />
          </div>

          {/* Duration dropdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Duration
            </label>
            <div style={{ position: 'relative' }}>
              <select
                value={durationMinutes}
                onChange={e => { setDurationMinutes(Number(e.target.value)); setDragOffsetHours(0) }}
                style={{
                  appearance: 'none', WebkitAppearance: 'none',
                  background: 'rgba(255,255,255,0.9)',
                  border: '1px solid rgba(148,163,184,0.3)',
                  borderRadius: 10, padding: '7px 32px 7px 12px',
                  fontSize: 13, fontWeight: 600, color: '#0f172a',
                  outline: 'none', cursor: 'pointer', width: '100%',
                }}
              >
                {DURATION_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {/* Chevron */}
              <svg style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>
          </div>

          {/* Best-time reset */}
          {bestWindow && dragOffsetHours !== 0 && (
            <button
              onClick={() => setDragOffsetHours(0)}
              style={{
                marginLeft: 'auto', padding: '8px 14px', borderRadius: 10,
                border: '1px solid rgba(59,130,246,0.3)',
                background: 'rgba(239,246,255,0.9)',
                color: '#2563eb', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              ↩ Best time
            </button>
          )}
        </div>

        {/* ── Status banner ── */}
        {outsideCities.length > 0 ? (
          <div style={{
            margin: '12px 26px 0',
            padding: '8px 14px', borderRadius: 10,
            background: 'rgba(255,251,235,0.9)',
            border: '1px solid rgba(245,158,11,0.3)',
            fontSize: 12, color: '#92400e',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 15 }}>⚠</span>
            <span>
              <strong>{outsideCities.map(c => c.name).join(', ')}</strong>
              {' '}outside business hours (09:00 – 19:00)
            </span>
          </div>
        ) : bestWindow ? (
          <div style={{
            margin: '12px 26px 0',
            padding: '8px 14px', borderRadius: 10,
            background: 'rgba(240,253,244,0.9)',
            border: '1px solid rgba(16,185,129,0.25)',
            fontSize: 12, color: '#065f46',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 15 }}>✓</span>
            <span>All cities within business hours</span>
          </div>
        ) : null}

        {/* ── Legend ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '10px 26px 0' }}>
          <div style={{ width: 96, flexShrink: 0 }} />
          <div style={{ display: 'flex', gap: 14, fontSize: 10, color: '#94a3b8', alignItems: 'center', flexWrap: 'wrap' }}>
            {[
              { bg: 'linear-gradient(180deg,#cbd5e1,#b0bec5)', border: 'rgba(148,163,184,0.5)', label: 'Business hrs 09–19' },
              { bg: 'linear-gradient(180deg,#f1f5f9,#e8edf2)', border: 'rgba(203,213,225,0.5)', label: 'Outside hours' },
              { bg: 'rgba(59,130,246,0.55)', border: '#3b82f6', label: 'Selected window' },
            ].map(s => (
              <span key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ display: 'inline-block', width: 16, height: 10, borderRadius: 3, background: s.bg, border: `1px solid ${s.border}` }} />
                {s.label}
              </span>
            ))}
          </div>
        </div>

        {/* ── Rows ── */}
        <div style={{ padding: '14px 26px 8px', overflowY: 'auto', flex: 1 }}>
          {schedulerCities.map(city => (
            <TimelineRow
              key={city.id}
              city={city}
              utcStart={suggestedStart}
              durationMinutes={durationMinutes}
              dragOffsetHours={dragOffsetHours}
              onDragStart={handlePointerDown}
              onCubeClick={setDragOffsetHours}
            />
          ))}
        </div>

        {/* ── Footer / export ── */}
        <div style={{
          padding: '14px 26px 20px',
          borderTop: '1px solid rgba(226,232,240,0.6)',
          background: 'rgba(248,250,252,0.5)',
        }}>
          <p style={{ margin: '0 0 10px', fontSize: 11, color: '#94a3b8', textAlign: 'center' }}>
            Add to your calendar
          </p>
          <CalendarExport utcStart={effectiveStart} utcEnd={effectiveEnd} cities={schedulerCities} />
        </div>

      </div>
    </div>
  )
}
