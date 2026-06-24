import React from 'react'

const BUTTONS = [
  { id: 'editor', label: 'E', title: 'Editor' },
  { id: 'files', label: 'F', title: 'Files' },
  { id: 'processes', label: 'P', title: 'Processes' },
]

export default function Sidebar({ activePanel, onAction }) {
  return (
    <div className="sidebar">
      <div className="sidebar-accent" style={{
        top: activePanel === 'editor' ? 54 : activePanel === 'files' ? 94 : activePanel === 'processes' ? 134 : 54
      }} />
      {BUTTONS.map((btn) => (
        <button
          key={btn.id}
          className={`sidebar-btn ${activePanel === btn.id ? 'active' : ''}`}
          onClick={() => onAction(btn.id)}
          title={btn.title}
        >
          <span className="sidebar-icon-text">{btn.label}</span>
        </button>
      ))}
      <button
        className="sidebar-btn sidebar-settings"
        onClick={() => onAction('settings')}
        title="Settings"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="8" cy="8" r="2.5" />
          <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" />
        </svg>
      </button>
    </div>
  )
}
