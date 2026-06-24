import React from 'react'

export default function ProcessSelector({ clients, selected, onToggle, onRefresh, loading }) {
  return (
    <div className="proc-panel">
      <div className="proc-header">
        <span className="proc-title">PROCESSES</span>
        <button className="proc-refresh" onClick={onRefresh} disabled={loading}>
          {loading ? '...' : '↻'}
        </button>
      </div>
      <div className="proc-list">
        {clients.length === 0 && !loading && (
          <div className="proc-empty">No processes detected</div>
        )}
        {loading && clients.length === 0 && (
          <div className="proc-empty">Scanning...</div>
        )}
        {clients.map((c) => {
          const pid = c[0]
          const name = c[1] || `PID ${pid}`
          const status = c[3]
          const ready = status === 3
          const isSelected = selected.includes(pid)
          return (
            <div
              key={pid}
              className={`proc-item ${isSelected ? 'selected' : ''} ${ready ? 'ready' : 'not-ready'}`}
              onClick={() => onToggle(pid)}
            >
              <div className="proc-check">{isSelected ? '●' : '○'}</div>
              <div className="proc-info">
                <div className="proc-name">{name}</div>
                <div className="proc-meta">
                  PID: {pid}
                  <span className={`proc-status ${ready ? 'ready' : ''}`}>
                    {ready ? 'Ready' : status === 2 ? 'Injected' : `Status ${status}`}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
