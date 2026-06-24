import React, { useEffect, useRef } from 'react'

export default function LogPanel({ logs, onClear }) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  return (
    <div className="log-panel">
      <div className="log-header">
        <span className="log-title">LOG</span>
        <span className="log-count">{logs.length}</span>
        <button className="log-clear" onClick={onClear}>Clear</button>
      </div>
      <div className="log-body">
        {logs.length === 0 && (
          <div className="log-empty">No activity yet</div>
        )}
        {logs.map((entry, i) => (
          <div key={i} className={`log-entry log-${entry.type}`}>
            <span className="log-time">{entry.time}</span>
            <span className="log-icon">
              {entry.type === 'success' ? '✓' : entry.type === 'error' ? '✗' : entry.type === 'warn' ? '!' : '›'}
            </span>
            <span className="log-msg">{entry.message}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  )
}
