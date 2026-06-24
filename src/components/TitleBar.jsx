import React, { useState, useEffect } from 'react'

export default function TitleBar() {
  const [maximized, setMaximized] = useState(false)

  useEffect(() => {
    window.moss?.window?.isMaximized?.().then(setMaximized)
    window.moss?.window?.onStateChange?.((state) => {
      setMaximized(state.maximized)
    })
  }, [])

  return (
    <div className="titlebar" data-tauri-drag-region>
      <div className="titlebar-brand">
        <span className="logo">MOSS</span>
        <span className="subtitle">script executor</span>
      </div>
      <div className="titlebar-controls">
        <button className="win-btn" onClick={() => window.moss?.window?.minimize?.()}>
          <svg width="10" height="1"><rect width="10" height="1" fill="currentColor" /></svg>
        </button>
        <button className="win-btn" onClick={() => window.moss?.window?.maximize?.()}>
          {maximized ? (
            <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.2">
              <rect x="2.5" y="0.6" width="7" height="7" rx="0.5" />
              <rect x="0.6" y="2.5" width="7" height="7" rx="0.5" fill="var(--titlebar, #0a0c08)" />
              <rect x="0.6" y="2.5" width="7" height="7" rx="0.5" />
            </svg>
          ) : (
            <svg width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.2">
              <rect x="0.6" y="0.6" width="7.8" height="7.8" />
            </svg>
          )}
        </button>
        <button className="win-btn win-close" onClick={() => window.moss?.window?.close?.()}>
          <svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.3">
            <line x1="1" y1="1" x2="9" y2="9" /><line x1="9" y1="1" x2="1" y2="9" />
          </svg>
        </button>
      </div>
    </div>
  )
}
