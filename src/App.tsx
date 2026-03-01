import { useReferenceTime } from './hooks/useReferenceTime'
import { useAppContext } from './context/AppContext'
import { LocalClock } from './components/LocalClock'
import { TimeScrubber } from './components/TimeScrubber'
import { CitySearch } from './components/CitySearch'
import { SchedulerPanel } from './components/SchedulerPanel'
import { WorldMap } from './components/WorldMap'
import { MeetingPlanner } from './components/MeetingPlanner'

/* ─── Section icons (inline SVG, 16 × 16) ─── */
function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  )
}
function SlidersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14"/>
      <line x1="4" y1="10" x2="4" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12" y2="3"/>
      <line x1="20" y1="21" x2="20" y2="16"/>
      <line x1="20" y1="12" x2="20" y2="3"/>
      <line x1="1" y1="14" x2="7" y2="14"/>
      <line x1="9" y1="8" x2="15" y2="8"/>
      <line x1="17" y1="16" x2="23" y2="16"/>
    </svg>
  )
}
function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  )
}
function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  )
}

/* ─── Section card wrapper ─── */
interface SectionProps {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
  flush?: boolean
}
function Section({ icon, title, children, flush }: SectionProps) {
  return (
    <div
      className="glass-card"
      style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 8 }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '9px 14px 8px',
          borderBottom: '1px solid rgba(148,163,184,0.14)',
          background: 'rgba(255,255,255,0.4)',
        }}
      >
        <span style={{ color: '#3b82f6', display: 'flex' }}>{icon}</span>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: '#64748b',
          }}
        >
          {title}
        </span>
      </div>
      {/* Body */}
      <div style={flush ? {} : { padding: '10px 14px' }}>
        {children}
      </div>
    </div>
  )
}

/* ─── Globe logo mark ─── */
function GlobeMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
      stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="2" y1="12" x2="22" y2="12"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  )
}

/* ─── Root ─── */
function AppInner() {
  useReferenceTime()
  const { state } = useAppContext()

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--page-bg)',
      }}
    >
      {/* ══ Sidebar ══ */}
      <aside
        className="glass-sidebar"
        style={{
          width: 300,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          padding: '14px 12px 12px',
        }}
      >
        {/* Brand */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '4px 4px 16px',
          }}
        >
          <GlobeMark />
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', letterSpacing: '-0.02em' }}>
              GlobalClock
            </div>
            <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 1 }}>
              World time & meeting planner
            </div>
          </div>
        </div>

        {/* Sections */}
        <Section icon={<ClockIcon />} title="Local Time">
          <LocalClock />
        </Section>

        <Section icon={<SlidersIcon />} title="Time Control" flush>
          <TimeScrubber />
        </Section>

        <Section icon={<SearchIcon />} title="Add City" flush>
          <CitySearch />
        </Section>

        <Section icon={<CalendarIcon />} title="Meeting Scheduler" flush>
          <SchedulerPanel />
        </Section>

        {/* Footer */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 12,
            fontSize: 10,
            color: '#cbd5e1',
            textAlign: 'center',
          }}
        >
          OpenStreetMap · CARTO · IANA TZ
        </div>
      </aside>

      {/* ══ Map ══ */}
      <main style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <WorldMap />
      </main>

      {/* ══ Modal ══ */}
      {state.meetingPlannerOpen && <MeetingPlanner />}
    </div>
  )
}

export function App() {
  return <AppInner />
}
