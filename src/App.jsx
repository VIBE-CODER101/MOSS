import React, { useState, useCallback, useRef, useEffect } from 'react'
import TitleBar from './components/TitleBar'
import Sidebar from './components/Sidebar'
import FilePanel from './components/FilePanel'
import Editor from './components/Editor'
import Toolbar from './components/Toolbar'
import ScriptBloxBrowser from './components/ScriptBloxBrowser'
import SettingsPanel from './components/SettingsPanel'
import LogPanel from './components/LogPanel'
import ProcessSelector from './components/ProcessSelector'
import Particles from './components/Particles'
import './App.css'

const THEMES = {
  moss:   { accent: '#5a8a3c', light: '#8cc064', dim: '#325024' },
  ocean:  { accent: '#2e86de', light: '#54a0ff', dim: '#1a5276' },
  ember:  { accent: '#e06030', light: '#f09060', dim: '#7b341e' },
  violet: { accent: '#8854d0', light: '#a78bfa', dim: '#553c9a' },
}

const INIT_TAB = { title: 'Untitled', content: '', filePath: null }

function loadSettings() {
  try {
    const raw = localStorage.getItem('moss-settings')
    if (raw) return JSON.parse(raw)
  } catch {}
  return { theme: 'moss', fontSize: 14, tabSize: 4, autoSave: false }
}

function saveSettings(s) {
  try { localStorage.setItem('moss-settings', JSON.stringify(s)) } catch {}
}

function timestamp() {
  const d = new Date()
  return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings)
  const [tabs, setTabs] = useState([{ ...INIT_TAB }])
  const [active, setActive] = useState(0)
  const [showBlox, setShowBlox] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [sidePanel, setSidePanel] = useState('editor')
  const [searchFilter, setSearchFilter] = useState('')
  const [logs, setLogs] = useState([])
  const [clients, setClients] = useState([])
  const [selectedPids, setSelectedPids] = useState([])
  const [clientsLoading, setClientsLoading] = useState(false)
  const editorRef = useRef(null)

  const addLog = useCallback((type, message) => {
    setLogs(prev => [...prev, { type, message, time: timestamp() }])
  }, [])

  useEffect(() => {
    const t = THEMES[settings.theme] || THEMES.moss
    const root = document.documentElement
    root.style.setProperty('--moss', t.accent)
    root.style.setProperty('--moss-light', t.light)
    root.style.setProperty('--moss-dim', t.dim)
    root.style.setProperty('--moss-glow', t.accent + '26')
  }, [settings.theme])

  useEffect(() => { saveSettings(settings) }, [settings])

  const updateSetting = useCallback((key, val) => {
    setSettings(prev => ({ ...prev, [key]: val }))
  }, [])

  const currentContent = tabs[active]?.content ?? ''

  const syncContent = useCallback((val) => {
    setTabs(prev => {
      const next = [...prev]
      next[active] = { ...next[active], content: val }
      return next
    })
  }, [active])

  const switchTab = useCallback((i) => {
    setTabs(prev => {
      const next = [...prev]
      next[active] = { ...next[active], content: editorRef.current?.value ?? next[active].content }
      return next
    })
    setActive(i)
  }, [active])

  const addTab = useCallback((title = 'Untitled', content = '', filePath = null) => {
    setTabs(prev => [...prev, { title, content, filePath }])
    setActive(prev => prev + 1)
  }, [])

  const closeTab = useCallback((i) => {
    setTabs(prev => {
      if (prev.length <= 1) return prev
      const next = prev.filter((_, idx) => idx !== i)
      setActive(cur => Math.min(cur, next.length - 1))
      return next
    })
  }, [])

  // ── Process management ──

  const refreshClients = useCallback(async () => {
    setClientsLoading(true)
    addLog('info', 'Scanning for Roblox processes...')
    try {
      const res = await window.moss?.dll?.getClients?.()
      if (res?.error) {
        addLog('error', 'GetClients failed: ' + res.error)
        setClients([])
      } else if (Array.isArray(res)) {
        setClients(res)
        const ready = res.filter(c => c[3] === 3).length
        const total = res.length
        addLog('success', `Found ${total} process${total !== 1 ? 'es' : ''}, ${ready} ready`)
      } else {
        setClients([])
        addLog('warn', 'No processes found')
      }
    } catch (err) {
      addLog('error', 'Scan error: ' + err.message)
      setClients([])
    }
    setClientsLoading(false)
  }, [addLog])

  const togglePid = useCallback((pid) => {
    setSelectedPids(prev =>
      prev.includes(pid) ? prev.filter(p => p !== pid) : [...prev, pid]
    )
  }, [])

  // ── File operations ──

  const importFile = async () => {
    const res = await window.moss?.fs?.openDialog?.({
      filters: [
        { name: 'Scripts', extensions: ['lua', 'txt', 'luau'] },
        { name: 'All', extensions: ['*'] },
      ],
      properties: ['openFile'],
    })
    if (!res || res.canceled || !res.filePaths?.length) return
    const filePath = res.filePaths[0]
    const file = await window.moss?.fs?.readFile?.(filePath)
    if (file?.content !== undefined) {
      const name = filePath.split(/[/\\]/).pop().replace(/\.[^.]+$/, '')
      addLog('success', `Imported: ${name}`)
      addTab(name, file.content, filePath)
    } else {
      addLog('error', `Failed to read: ${filePath}`)
    }
  }

  const saveFile = async () => {
    const tab = tabs[active]
    if (!tab) return
    const opts = tab.filePath
      ? { defaultPath: tab.filePath }
      : {
          defaultPath: tab.title + '.lua',
          filters: [
            { name: 'Lua Scripts', extensions: ['lua'] },
            { name: 'Text Files', extensions: ['txt'] },
          ],
        }
    const res = await window.moss?.fs?.saveDialog?.(opts)
    if (!res || res.canceled || !res.filePath) return
    const writeRes = await window.moss?.fs?.writeFile?.(res.filePath, tab.content)
    if (writeRes?.ok) {
      addLog('success', `Saved: ${res.filePath.split(/[/\\]/).pop()}`)
      setTabs(prev => {
        const next = [...prev]
        next[active] = {
          ...next[active],
          filePath: res.filePath,
          title: res.filePath.split(/[/\\]/).pop().replace(/\.[^.]+$/, ''),
        }
        return next
      })
    } else {
      addLog('error', 'Save failed: ' + (writeRes?.error || 'unknown'))
    }
  }

  // ── Execute / Inject ──

  const execute = async () => {
    if (settings.autoSave) await saveFile()
    const script = editorRef.current?.value ?? tabs[active]?.content ?? ''
    if (!script.trim()) { addLog('warn', 'Script is empty'); return }

    let pids = selectedPids
    if (pids.length === 0) {
      addLog('info', 'No processes selected, scanning all...')
      await refreshClients()
      const res = await window.moss?.dll?.getClients?.()
      if (Array.isArray(res)) {
        pids = res.filter(c => c[3] === 3).map(c => c[0])
        if (pids.length > 0) {
          setSelectedPids(pids)
          addLog('info', `Auto-selected ${pids.length} ready process${pids.length !== 1 ? 'es' : ''}`)
        }
      }
    }

    if (pids.length === 0) {
      addLog('error', 'No ready clients to execute on')
      return
    }

    addLog('info', `Executing on ${pids.length} process${pids.length !== 1 ? 'es' : ''} (${pids.join(', ')})`)
    const execRes = await window.moss?.dll?.execute?.(script, pids)
    if (execRes?.ok) {
      addLog('success', 'Script executed successfully')
    } else {
      addLog('error', 'Execute failed: ' + (execRes?.error || 'unknown error'))
    }
  }

  const inject = async () => {
    let pids = selectedPids
    if (pids.length === 0) {
      addLog('warn', 'No processes selected, attempting global attach...')
    } else {
      addLog('info', `Attaching to ${pids.length} process${pids.length !== 1 ? 'es' : ''}...`)
    }

    const res = await window.moss?.dll?.attach?.()
    if (res?.ok) {
      addLog('success', 'Attach successful')
    } else {
      addLog('error', 'Attach failed: ' + (res?.error || 'unknown error'))
    }

    setTimeout(refreshClients, 1000)
  }

  const onBloxSelect = (title, content) => {
    addTab(title, content)
    setShowBlox(false)
    addLog('success', `Loaded script: ${title}`)
  }

  const filteredTabs = tabs.filter(t =>
    !searchFilter || t.title.toLowerCase().includes(searchFilter.toLowerCase())
  )

  const handleSidebarAction = (action) => {
    if (action === 'settings') setShowSettings(true)
    else if (action === 'processes') {
      setSidePanel(sidePanel === 'processes' ? 'editor' : 'processes')
      if (sidePanel !== 'processes') refreshClients()
    }
    else setSidePanel(action)
  }

  return (
    <div className="moss-app">
      <TitleBar />
      <Sidebar activePanel={sidePanel} onAction={handleSidebarAction} />
      {sidePanel === 'files' && (
        <FilePanel
          tabs={tabs}
          active={active}
          filteredTabs={filteredTabs}
          searchFilter={searchFilter}
          onSearch={setSearchFilter}
          onSwitch={switchTab}
          onAdd={() => addTab()}
        />
      )}
      {sidePanel === 'processes' && (
        <ProcessSelector
          clients={clients}
          selected={selectedPids}
          onToggle={togglePid}
          onRefresh={refreshClients}
          loading={clientsLoading}
        />
      )}
      {sidePanel !== 'files' && sidePanel !== 'processes' && (
        <div className="file-panel-placeholder" />
      )}
      <div className="main-area">
        <Toolbar
          tabs={tabs}
          active={active}
          onSwitch={switchTab}
          onAdd={() => addTab()}
          onClose={closeTab}
          onImport={importFile}
          onSave={saveFile}
          onExecute={execute}
          onInject={inject}
          onScripts={() => setShowBlox(true)}
        />
        <div className="editor-and-log">
          <Editor
            ref={editorRef}
            value={currentContent}
            onChange={syncContent}
            fontSize={settings.fontSize}
            tabSize={settings.tabSize}
          />
          <LogPanel logs={logs} onClear={() => setLogs([])} />
        </div>
      </div>
      {showBlox && (
        <ScriptBloxBrowser onSelect={onBloxSelect} onClose={() => setShowBlox(false)} />
      )}
      {showSettings && (
        <SettingsPanel settings={settings} onUpdate={updateSetting} onClose={() => setShowSettings(false)} />
      )}
      <Particles />
    </div>
  )
}
