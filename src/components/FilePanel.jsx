import React from 'react'

export default function FilePanel({ tabs, active, filteredTabs, searchFilter, onSearch, onSwitch, onAdd }) {
  return (
    <div className="file-panel">
      <div className="file-panel-header">
        <span className="file-panel-label">EXPLORER</span>
        <button className="file-panel-add" onClick={onAdd}>+</button>
      </div>
      <input
        className="file-search"
        placeholder="Search files..."
        value={searchFilter}
        onChange={e => onSearch(e.target.value)}
      />
      <div className="file-list">
        {(filteredTabs || tabs).map((tab, _i) => {
          const realIndex = tabs.indexOf(tab)
          return (
            <div
              key={realIndex}
              className={`file-item ${realIndex === active ? 'active' : ''}`}
              onClick={() => onSwitch(realIndex)}
            >
              <span className="file-item-icon">▸</span>
              <span className="file-item-name">{tab.title}</span>
              {tab.filePath && <span className="file-item-path" title={tab.filePath}>●</span>}
            </div>
          )
        })}
        {filteredTabs && filteredTabs.length === 0 && searchFilter && (
          <div className="file-item-empty">No matches</div>
        )}
      </div>
    </div>
  )
}
