import React from 'react'

export default function Toolbar({ tabs, active, onSwitch, onAdd, onClose, onImport, onSave, onExecute, onInject, onScripts }) {
  return (
    <div className="toolbar">
      <div className="toolbar-tabs">
        <button className="toolbar-add" onClick={onAdd}>+</button>
        {tabs.map((tab, i) => (
          <div
            key={i}
            className={`tab ${i === active ? 'active' : ''}`}
            onClick={() => onSwitch(i)}
          >
            <span className="tab-title">{tab.title}</span>
            <button
              className="tab-close"
              onClick={(e) => { e.stopPropagation(); onClose(i) }}
            >×</button>
          </div>
        ))}
      </div>
      <div className="toolbar-actions">
        <button className="tool-btn" onClick={onSave} title="Save current script">Save</button>
        <button className="tool-btn" onClick={onImport} title="Import script file">Import</button>
        <button className="tool-btn tool-scripts" onClick={onScripts} title="Browse ScriptBlox scripts">☰ SCRIPTS</button>
        <button className="tool-btn tool-inject" onClick={onInject} title="Attach/inject to process">⚡ INJECT</button>
        <button className="tool-btn tool-execute" onClick={onExecute} title="Execute script on clients">▶ EXECUTE</button>
      </div>
    </div>
  )
}
