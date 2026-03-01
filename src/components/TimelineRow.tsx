import { useMemo, useCallback } from 'react'
import { DateTime } from 'luxon'
import { City } from '../types'
import { cityTime, utcOffsetString } from '../lib/timeUtils'

interface Props {
  city: City
  utcStart: DateTime
  durationMinutes: number
  dragOffsetHours: number
  onDragStart: (e: React.PointerEvent<HTMLDivElement>) => void
  onCubeClick: (newOffsetHours: number) => void
}

const WORK_START = 9
const WORK_END   = 19

export function TimelineRow({ city, utcStart, durationMinutes, dragOffsetHours, onDragStart, onCubeClick }: Props) {
  const effectiveStart = utcStart.plus({ hours: dragOffsetHours })
  const effectiveEnd   = effectiveStart.plus({ minutes: durationMinutes })
  const localStart     = cityTime(effectiveStart, city)
  const localEnd       = cityTime(effectiveEnd, city)

  const startHour = localStart.hour + localStart.minute / 60
  const leftPct   = (startHour / 24) * 100
  const widthPct  = (durationMinutes / 60 / 24) * 100

  const isOutside =
    localStart.hour < WORK_START ||
    localEnd.hour > WORK_END ||
    (localEnd.hour === WORK_END && localEnd.minute > 0)

  const cubes = useMemo(
    () => Array.from({ length: 24 }, (_, i) => ({ hour: i, isWork: i >= WORK_START && i < WORK_END })),
    []
  )

  // When a cube is clicked, snap the selection start to that local hour
  const handleCubeClick = useCallback((clickedLocalHour: number) => {
    const baseLocal = cityTime(utcStart, city)
    const baseHourFrac = baseLocal.hour + baseLocal.minute / 60
    const raw = clickedLocalHour - baseHourFrac
    const snapped = Math.round(raw * 4) / 4   // 15-min granularity
    onCubeClick(Math.max(-12, Math.min(12, snapped)))
  }, [utcStart, city, onCubeClick])

  // Light-theme color tokens
  const selColor  = isOutside ? '#d97706' : '#2563eb'
  const selFill   = isOutside ? 'rgba(245,158,11,0.55)' : 'rgba(59,130,246,0.55)'
  const selBg     = isOutside ? 'rgba(245,158,11,0.09)' : 'rgba(59,130,246,0.08)'
  const selBorder = isOutside ? 'rgba(217,119,6,0.4)'   : 'rgba(37,99,235,0.35)'

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '96px 1fr 128px', gap: 12, alignItems: 'center', marginBottom: 12 }}>

      {/* City label */}
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b', lineHeight: 1.3 }}>
          {city.name}
        </div>
        <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 1 }}>
          {city.country} · {utcOffsetString(localStart)}
        </div>
      </div>

      {/* Cube track */}
      <div style={{ position: 'relative' }}>

        {/* Cubes */}
        <div style={{ display: 'flex', gap: 2 }}>
          {cubes.map(({ hour, isWork }) => (
            <div
              key={hour}
              title={`${String(hour).padStart(2, '0')}:00`}
              onClick={() => handleCubeClick(hour)}
              style={{
                flex: 1,
                height: 30,
                borderRadius: 4,
                cursor: 'pointer',
                // Work hours: slate-300/400 — visible "business" gray
                // Off hours:  slate-100/200 — lighter, still present
                background: isWork
                  ? 'linear-gradient(180deg, #cbd5e1 0%, #b0bec5 100%)'
                  : 'linear-gradient(180deg, #f1f5f9 0%, #e8edf2 100%)',
                border: `1px solid ${isWork ? 'rgba(148,163,184,0.5)' : 'rgba(203,213,225,0.5)'}`,
                boxShadow: isWork
                  ? 'inset 0 1px 0 rgba(255,255,255,0.6)'
                  : 'inset 0 1px 0 rgba(255,255,255,0.8)',
              }}
            />
          ))}
        </div>

        {/* Axis ticks */}
        <div style={{ position: 'relative', height: 13, marginTop: 2 }}>
          {[0, 6, 12, 18].map(h => (
            <span key={h} style={{
              position: 'absolute',
              left: `${(h / 24) * 100}%`,
              transform: 'translateX(-50%)',
              fontSize: 9,
              color: '#94a3b8',
              userSelect: 'none',
              fontVariantNumeric: 'tabular-nums',
            }}>
              {h === 0 ? '12a' : h === 12 ? '12p' : h < 12 ? `${h}a` : `${h - 12}p`}
            </span>
          ))}
        </div>

        {/* Draggable selection block */}
        <div
          onPointerDown={onDragStart}
          className="active:cursor-grabbing"
          style={{
            position: 'absolute',
            top: 0,
            height: 30,
            left: `${Math.max(0, Math.min(leftPct, 99))}%`,
            width: `${widthPct}%`,
            minWidth: 4,
            background: selFill,
            border: `2px solid ${selColor}`,
            borderRadius: 5,
            boxShadow: `0 0 0 3px ${selBg}, 0 2px 8px ${selBg}`,
            cursor: 'grab',
          }}
        />
      </div>

      {/* Time badge — outside the track */}
      <div style={{
        background: selBg,
        border: `1px solid ${selBorder}`,
        borderRadius: 10,
        padding: '6px 10px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}>
        <span style={{
          fontSize: 12, fontWeight: 700, color: selColor,
          fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
          fontFamily: 'JetBrains Mono, monospace',
        }}>
          {localStart.toFormat('h:mm a')}
        </span>
        <span style={{ fontSize: 9, color: '#94a3b8' }}>to</span>
        <span style={{
          fontSize: 12, fontWeight: 700, color: selColor,
          fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
          fontFamily: 'JetBrains Mono, monospace',
        }}>
          {localEnd.toFormat('h:mm a')}
        </span>
      </div>
    </div>
  )
}
