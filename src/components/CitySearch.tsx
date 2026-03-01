import { useState, useRef, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import { searchableCities } from '../data/searchableCities'
import { City } from '../types'

function filterCities(q: string): City[] {
  if (!q.trim()) return []
  const lq = q.toLowerCase()
  return searchableCities
    .filter(c => c.name.toLowerCase().includes(lq) || c.country.toLowerCase().includes(lq))
    .slice(0, 8)
}

export function CitySearch() {
  const { dispatch, state } = useAppContext()
  const [query, setQuery]   = useState('')
  const [results, setResults] = useState<City[]>([])
  const [open, setOpen]     = useState(false)
  const inputRef   = useRef<HTMLInputElement>(null)
  const dropRef    = useRef<HTMLDivElement>(null)

  useEffect(() => { setResults(filterCities(query)) }, [query])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!dropRef.current?.contains(e.target as Node) &&
          !inputRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function handleSelect(city: City) {
    dispatch({ type: 'ADD_CITY', payload: { ...city, id: `user-${city.id}-${Date.now()}` } })
    setQuery('')
    setOpen(false)
  }

  return (
    <div style={{ padding: '10px 14px', position: 'relative' }}>
      <input
        ref={inputRef}
        value={query}
        onChange={e => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        placeholder="Search city…"
        style={{
          width: '100%',
          background: 'rgba(255,255,255,0.8)',
          border: '1px solid rgba(148,163,184,0.3)',
          borderRadius: 10,
          padding: '7px 12px',
          fontSize: 13,
          color: '#0f172a',
          outline: 'none',
          boxSizing: 'border-box',
          transition: 'border-color 0.15s, box-shadow 0.15s',
        }}
        onFocusCapture={e => {
          e.currentTarget.style.borderColor = '#3b82f6'
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)'
        }}
        onBlurCapture={e => {
          e.currentTarget.style.borderColor = 'rgba(148,163,184,0.3)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      />

      {open && results.length > 0 && (
        <div
          ref={dropRef}
          style={{
            position: 'absolute',
            left: 14, right: 14,
            top: 'calc(100% - 4px)',
            zIndex: 200,
            background: 'rgba(255,255,255,0.96)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(226,232,240,0.9)',
            borderRadius: 12,
            boxShadow: '0 8px 32px rgba(100,116,139,0.16)',
            overflow: 'hidden',
          }}
        >
          {results.map(city => {
            const added = state.mapCities.some(c => c.name === city.name && c.tz === city.tz)
            return (
              <button
                key={city.id}
                onClick={() => handleSelect(city)}
                disabled={added}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid rgba(226,232,240,0.5)',
                  fontSize: 13,
                  color: added ? '#94a3b8' : '#0f172a',
                  cursor: added ? 'default' : 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => { if (!added) e.currentTarget.style.background = 'rgba(59,130,246,0.06)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
              >
                <span>
                  {city.name}
                  <span style={{ marginLeft: 6, fontSize: 11, color: '#94a3b8' }}>{city.country}</span>
                </span>
                {added && <span style={{ fontSize: 10, color: '#cbd5e1' }}>added</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
