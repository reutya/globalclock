import { DateTime } from 'luxon'
import { City } from '../types'
import { buildGoogleCalendarUrl, buildOutlookUrl } from '../lib/calendarLinks'
import { buildICS, downloadICS } from '../lib/ics'
import { useAppContext } from '../context/AppContext'

interface Props {
  utcStart: DateTime
  utcEnd: DateTime
  cities: City[]
}

export function CalendarExport({ utcStart, utcEnd, cities }: Props) {
  const { state } = useAppContext()

  const handleGoogle = () =>
    window.open(buildGoogleCalendarUrl(utcStart, utcEnd, cities), '_blank', 'noopener,noreferrer')

  const handleOutlook = () =>
    window.open(buildOutlookUrl(utcStart, utcEnd, cities), '_blank', 'noopener,noreferrer')

  const handleICal = () =>
    downloadICS(buildICS(utcStart, utcEnd, cities, state.localCity.tz), 'global-meeting.ics')

  const base: React.CSSProperties = {
    flex: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 7, padding: '9px 14px', borderRadius: 11,
    fontSize: 12, fontWeight: 600, cursor: 'pointer',
    border: 'none', transition: 'opacity 0.15s',
    whiteSpace: 'nowrap',
  }

  return (
    <div style={{ display: 'flex', gap: 8 }}>

      {/* ── Google Calendar ── */}
      <button
        onClick={handleGoogle}
        title="Open in Google Calendar"
        style={{
          ...base,
          background: 'linear-gradient(135deg, #1a73e8 0%, #1557d1 100%)',
          color: '#fff',
          boxShadow: '0 4px 14px rgba(26,115,232,0.28)',
        }}
        onMouseEnter={e => (e.currentTarget.style.opacity = '0.88')}
        onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
      >
        {/* Google "G" mark */}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#fff" fillOpacity=".9"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#fff" fillOpacity=".9"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#fff" fillOpacity=".75"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#fff" fillOpacity=".75"/>
        </svg>
        Google
      </button>

      {/* ── Outlook ── */}
      <button
        onClick={handleOutlook}
        title="Open in Outlook (web)"
        style={{
          ...base,
          background: 'linear-gradient(135deg, #0078d4 0%, #005a9e 100%)',
          color: '#fff',
          boxShadow: '0 4px 14px rgba(0,120,212,0.28)',
        }}
        onMouseEnter={e => (e.currentTarget.style.opacity = '0.88')}
        onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
      >
        {/* Outlook envelope-calendar mark */}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="4" width="13" height="13" rx="2" fill="#fff" fillOpacity=".15"/>
          <rect x="2" y="4" width="13" height="13" rx="2" stroke="#fff" strokeWidth="1.8"/>
          <line x1="2" y1="8" x2="15" y2="8" stroke="#fff" strokeWidth="1.5"/>
          <line x1="6" y1="2" x2="6" y2="6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
          <line x1="11" y1="2" x2="11" y2="6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
          {/* right pane / envelope suggestion */}
          <rect x="13" y="11" width="9" height="9" rx="1.5" fill="#0078d4" stroke="#fff" strokeWidth="1.5"/>
          <polyline points="13,11 17.5,15 22,11" stroke="#fff" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Outlook
      </button>

      {/* ── Apple iCal ── */}
      <button
        onClick={handleICal}
        title="Download .ics — opens in Apple Calendar"
        style={{
          ...base,
          background: 'rgba(255,255,255,0.88)',
          color: '#374151',
          border: '1px solid rgba(148,163,184,0.35)',
          boxShadow: '0 2px 8px rgba(148,163,184,0.12)',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,1)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.88)')}
      >
        {/* Apple Calendar red-header icon */}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="4" width="20" height="18" rx="3" fill="#fff" stroke="#d1d5db" strokeWidth="1.5"/>
          <rect x="2" y="4" width="20" height="6" rx="3" fill="#ef4444"/>
          <rect x="2" y="7" width="20" height="3" fill="#ef4444"/>
          <line x1="8" y1="2" x2="8" y2="7" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
          <line x1="16" y1="2" x2="16" y2="7" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
          <text x="12" y="19" textAnchor="middle" fontSize="7" fontWeight="700" fill="#111827" fontFamily="system-ui">iCal</text>
        </svg>
        Apple iCal
      </button>

    </div>
  )
}
