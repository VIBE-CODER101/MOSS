import React, { useState, useEffect, useCallback } from 'react'

export default function ScriptBloxBrowser({ onSelect, onClose }) {
  const [scripts, setScripts] = useState([])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(1)
  const [loading, setLoading] = useState('Loading...')
  const [selectedIdx, setSelectedIdx] = useState(-1)

  const fetchScripts = useCallback(async (q, p) => {
    setLoading('Loading...')
    setSelectedIdx(-1)
    try {
      const res = q
        ? await window.moss.api.searchScripts(q, p)
        : await window.moss.api.fetchScripts(p)
      if (res?.result?.scripts) {
        setScripts(res.result.scripts)
        setTotal(res.result.totalPages || 1)
        setLoading(`${res.result.scripts.length} scripts`)
      } else if (res?.error) {
        setScripts([])
        setLoading('Error: ' + res.error)
      } else {
        setScripts([])
        setLoading('No results')
      }
    } catch (err) {
      setScripts([])
      setLoading('Connection failed')
    }
  }, [])

  useEffect(() => { fetchScripts('', 1) }, [fetchScripts])

  const search = () => {
    setPage(1)
    fetchScripts(query.trim(), 1)
  }

  const goPage = (p) => {
    setPage(p)
    fetchScripts(query.trim(), p)
  }

  const loadScript = (s) => {
    if (s.script) onSelect(s.title || 'ScriptBlox', s.script)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose()
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIdx(prev => Math.min(prev + 1, scripts.length - 1))
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIdx(prev => Math.max(prev - 1, 0))
    }
    if (e.key === 'Enter' && selectedIdx >= 0 && selectedIdx < scripts.length) {
      loadScript(scripts[selectedIdx])
    }
  }

  return (
    <div className="blox-overlay" onClick={onClose} onKeyDown={handleKeyDown} tabIndex={-1} ref={el => el?.focus()}>
      <div className="blox-modal" onClick={e => e.stopPropagation()}>
        <div className="blox-titlebar">
          <span className="blox-title">ScriptBlox Browser</span>
          <button className="blox-close" onClick={onClose}>×</button>
        </div>
        <div className="blox-search">
          <input
            className="blox-input"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
            placeholder="Search scripts..."
            autoFocus
          />
          <button className="blox-btn blox-btn-primary" onClick={search}>Search</button>
          <button className="blox-btn" onClick={() => { setQuery(''); setPage(1); fetchScripts('', 1) }}>Trending</button>
        </div>
        <div className="blox-results">
          {scripts.map((s, i) => (
            <div
              key={i}
              className={`blox-result ${i === selectedIdx ? 'selected' : ''}`}
              onClick={() => loadScript(s)}
              onMouseEnter={() => setSelectedIdx(i)}
            >
              <div className="blox-result-title">{s.title || 'Untitled'}</div>
              <div className="blox-result-info">
                {s.game?.name || 'Unknown'}
                {' | ★ '}
                {s.views > 1000 ? (s.views / 1000).toFixed(1) + 'k' : s.views}
                {' | '}
                {s.scriptType === 'paid' ? 'Paid' : 'Free'}
                {s.verified ? ' [Verified]' : ''}
                {s.isUniversal ? ' [Universal]' : ''}
                {s.isPatched ? ' [Patched]' : ''}
              </div>
            </div>
          ))}
          {scripts.length === 0 && loading !== 'Loading...' && (
            <div className="blox-empty">{loading}</div>
          )}
        </div>
        <div className="blox-footer">
          <button className="blox-btn" disabled={page <= 1} onClick={() => goPage(page - 1)}>◀</button>
          <span className="blox-page">Page {page} of {total}</span>
          <button className="blox-btn" disabled={page >= total} onClick={() => goPage(page + 1)}>▶</button>
          <span className="blox-status">{loading}</span>
        </div>
      </div>
    </div>
  )
}
