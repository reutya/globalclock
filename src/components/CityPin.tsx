import { City } from '../types'
import { DateTime } from 'luxon'
import { cityTime, formatTime, isWorkHours } from '../lib/timeUtils'

// White halo makes text legible over any map tile without a box background
const TEXT_SHADOW = '0 0 4px rgba(255,255,255,1), 0 0 8px rgba(255,255,255,0.9), 0 1px 2px rgba(255,255,255,0.8)'

export function buildPinHtml(
  city: City,
  refUtc: DateTime,
  localCity: City,
  selected: boolean
): string {
  const dt    = cityTime(refUtc, city)
  const open  = isWorkHours(dt)
  const time  = formatTime(dt)

  // ── Colour scheme ──────────────────────────────────────────────────────
  const dotColor   = selected ? '#3b82f6'             : open ? '#10b981'          : '#f59e0b'
  const dotGlow    = selected ? 'rgba(59,130,246,0.5)': open ? 'rgba(16,185,129,0.45)' : 'rgba(245,158,11,0.45)'
  const dotRing    = selected ? 'rgba(59,130,246,0.25)': 'rgba(255,255,255,0.9)'
  const nameColor  = selected ? '#1d4ed8' : '#0f172a'
  const timeColor  = selected ? '#2563eb' : '#3b82f6'

  // ── Dot ───────────────────────────────────────────────────────────────
  const dot = `
    <div style="
      width:13px; height:13px; border-radius:50%;
      background:${dotColor};
      box-shadow: 0 0 0 3px ${dotRing}, 0 0 10px ${dotGlow};
      margin:0 auto 5px;
      flex-shrink:0;
    "></div>
  `

  // ── Selected ring underneath dot (extra accent) ────────────────────────
  const selectedRing = selected ? `
    <div style="
      position:absolute; top:-4px; left:50%; transform:translateX(-50%);
      width:21px; height:21px; border-radius:50%;
      border:2px solid rgba(59,130,246,0.5);
      background:rgba(59,130,246,0.08);
    "></div>
  ` : ''

  return `
    <div style="
      display:flex; flex-direction:column; align-items:center;
      text-align:center; cursor:pointer;
      position:relative;
      padding:4px 8px 2px;
      min-width:80px;
      user-select:none;
    ">
      <div style="position:relative; display:flex; align-items:center; justify-content:center; margin-bottom:5px;">
        ${selectedRing}
        <div style="
          width:13px; height:13px; border-radius:50%;
          background:${dotColor};
          box-shadow: 0 0 0 3px ${dotRing}, 0 0 10px ${dotGlow};
          position:relative; z-index:1;
        "></div>
      </div>

      <div style="
        font-family:'Inter',system-ui,sans-serif;
        font-size:13px; font-weight:700;
        color:${nameColor};
        line-height:1.2;
        text-shadow:${TEXT_SHADOW};
        white-space:nowrap;
      ">${city.name}</div>

      <div style="
        font-family:'JetBrains Mono',monospace;
        font-size:13px; font-weight:700;
        color:${timeColor};
        letter-spacing:-0.02em;
        text-shadow:${TEXT_SHADOW};
        white-space:nowrap;
        margin-top:1px;
      ">${time}</div>
    </div>
  `
}
