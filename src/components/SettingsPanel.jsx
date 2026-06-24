import React from 'react'

const THEMES = [
  { id: 'moss', name: 'Moss', accent: '#5a8a3c' },
  { id: 'ocean', name: 'Ocean', accent: '#2e86de' },
  { id: 'ember', name: 'Ember', accent: '#e06030' },
  { id: 'violet', name: 'Violet', accent: '#8854d0' },
]

export default function SettingsPanel({ settings, onUpdate, onClose }) {
  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={e => e.stopPropagation()}>
        <div className="settings-titlebar">
          <span className="settings-title">Settings</span>
          <button className="settings-close" onClick={onClose}>×</button>
        </div>
        <div className="settings-body">
          {/* Theme */}
          <div className="settings-section">
            <div className="settings-section-title">Appearance</div>
            <div className="settings-row">
              <label>Theme</label>
              <div className="settings-themes">
                {THEMES.map(t => (
                  <button
                    key={t.id}
                    className={`settings-theme-btn ${settings.theme === t.id ? 'active' : ''}`}
                    onClick={() => onUpdate('theme', t.id)}
                  >
                    <span className="settings-theme-dot" style={{ background: t.accent }} />
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Editor */}
          <div className="settings-section">
            <div className="settings-section-title">Editor</div>
            <div className="settings-row">
              <label>Font Size</label>
              <div className="settings-control">
                <button
                  className="settings-num-btn"
                  onClick={() => onUpdate('fontSize', Math.max(10, settings.fontSize - 1))}
                >−</button>
                <span className="settings-num-val">{settings.fontSize}px</span>
                <button
                  className="settings-num-btn"
                  onClick={() => onUpdate('fontSize', Math.min(24, settings.fontSize + 1))}
                >+</button>
              </div>
            </div>
            <div className="settings-row">
              <label>Tab Size</label>
              <div className="settings-control">
                {[2, 4, 8].map(s => (
                  <button
                    key={s}
                    className={`settings-tab-btn ${settings.tabSize === s ? 'active' : ''}`}
                    onClick={() => onUpdate('tabSize', s)}
                  >{s}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Behavior */}
          <div className="settings-section">
            <div className="settings-section-title">Behavior</div>
            <div className="settings-row">
              <label>Auto-save on execute</label>
              <button
                className={`settings-toggle ${settings.autoSave ? 'on' : ''}`}
                onClick={() => onUpdate('autoSave', !settings.autoSave)}
              >
                <span className="settings-toggle-knob" />
              </button>
            </div>
            <div className="settings-row">
              <label>Confirm before closing</label>
              <button
                className={`settings-toggle ${settings.confirmClose ? 'on' : ''}`}
                onClick={() => onUpdate('confirmClose', !settings.confirmClose)}
              >
                <span className="settings-toggle-knob" />
              </button>
            </div>
          </div>

          {/* About */}
          <div className="settings-section">
            <div className="settings-section-title">About</div>
            <div className="settings-about">
              <div className="settings-about-line">MOSS Script Executor</div>
              <div className="settings-about-line dim">Electron + React • v1.0.0</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
