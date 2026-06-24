const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const { spawn } = require('child_process')
const readline = require('readline')

let mainWindow = null
let bridgeProcess = null
let bridgeReady = false
let bridgeQueue = []
let bridgeId = 0

// ── Bridge ──

function findBridge() {
  // Production: bundled as extraResource next to app
  const prodPath = path.join(process.resourcesPath, 'bridge', 'moss-bridge.exe')
  if (fs.existsSync(prodPath)) return prodPath

  // Dev: built from project
  const devPath = path.join(__dirname, '..', 'bridge', 'dist', 'moss-bridge.exe')
  if (fs.existsSync(devPath)) return devPath

  const candidates = [
    path.join(__dirname, '..', 'bridge', 'bin', 'Debug', 'net8.0-windows', 'moss-bridge.exe'),
    path.join(__dirname, '..', 'bridge', 'bin', 'Release', 'net8.0-windows', 'moss-bridge.exe'),
  ]
  for (const p of candidates) {
    if (fs.existsSync(p)) return p
  }
  return null
}

function findXenoDll() {
  const candidates = [
    path.join(__dirname, '..', 'bridge', 'bin', 'Debug', 'net8.0-windows', 'Xeno.dll'),
    path.join(__dirname, '..', '..', 'WinFormsApp1', 'bin', 'Debug', 'net8.0-windows', 'Xeno.dll'),
    path.join(__dirname, '..', '..', 'WinFormsApp1', 'WinFormsApp1', 'bin', 'Debug', 'net8.0-windows', 'Xeno.dll'),
  ]
  for (const p of candidates) {
    if (fs.existsSync(p)) return p
  }
  return null
}

function createBridgeProcess() {
  const bridgePath = findBridge()
  if (!bridgePath) {
    console.error('Bridge exe not found')
    return null
  }

  const bridgeDir = path.dirname(bridgePath)
  const xenoDir = path.dirname(findXenoDll() || bridgeDir)
  const deps = ['Xeno.dll','XenoUI.dll','libcrypto-3-x64.dll','libcurl.dll','libssl-3-x64.dll','xxhash.dll','zlib1.dll','zstd.dll']

  for (const dll of deps) {
    const dest = path.join(bridgeDir, dll)
    if (!fs.existsSync(dest)) {
      const src = path.join(xenoDir, dll)
      if (fs.existsSync(src)) {
        try { fs.copyFileSync(src, dest) } catch {}
      }
    }
  }

  console.log('Spawning bridge:', bridgePath)
  console.log('Bridge dir:', bridgeDir)
  console.log('Xeno.dll:', xenoPath ? 'found' : 'NOT FOUND')

  const proc = spawn(bridgePath, [], {
    stdio: ['pipe', 'pipe', 'pipe'],
    cwd: bridgeDir,
    env: { ...process.env, PATH: bridgeDir + ';' + (process.env.PATH || '') },
  })

  proc.on('error', (err) => {
    console.error('Bridge spawn error:', err.message)
    bridgeReady = false
  })

  proc.on('exit', (code) => {
    console.error('Bridge exited with code:', code)
    bridgeReady = false
    bridgeProcess = null
    // Reject pending requests
    for (const pending of bridgeQueue) {
      pending.reject(new Error('Bridge process exited'))
    }
    bridgeQueue = []
  })

  // Use readline for line-based output parsing
  const rl = readline.createInterface({ input: proc.stdout })
  rl.on('line', (line) => {
    try {
      const msg = JSON.parse(line)
      // First message is "bridge ready"
      if (msg.ok && msg.msg === 'bridge ready' && !bridgeReady) {
        bridgeReady = true
        console.log('Bridge is ready')
        return
      }
      // Match to pending request
      if (bridgeQueue.length > 0) {
        const pending = bridgeQueue.shift()
        clearTimeout(pending.timeout)
        pending.resolve(msg)
      }
    } catch (e) {
      console.error('Bridge parse error:', line, e.message)
    }
  })

  proc.stderr.on('data', (d) => {
    const s = d.toString().trim()
    if (s) console.error('Bridge stderr:', s)
  })

  return proc
}

function sendBridge(command, ...args) {
  return new Promise((resolve, reject) => {
    if (!bridgeProcess || !bridgeReady) {
      resolve({ error: 'Bridge not running. Make sure Xeno.dll is in the bridge/ directory.' })
      return
    }

    const id = ++bridgeId
    const req = JSON.stringify({ id, cmd: command, args })

    const timeout = setTimeout(() => {
      bridgeQueue = bridgeQueue.filter(p => p.id !== id)
      resolve({ error: `Bridge timeout (5s) for command: ${command}` })
    }, 5000)

    bridgeQueue.push({ id, resolve, reject, timeout })

    try {
      bridgeProcess.stdin.write(req + '\n')
    } catch (e) {
      clearTimeout(timeout)
      bridgeQueue = bridgeQueue.filter(p => p.id !== id)
      resolve({ error: 'Failed to write to bridge: ' + e.message })
    }
  })
}

// ── Window ──

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 620,
    minWidth: 800,
    minHeight: 500,
    frame: false,
    backgroundColor: '#0e0e10',
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  mainWindow.on('maximize', () => mainWindow.webContents.send('win:state', { maximized: true }))
  mainWindow.on('unmaximize', () => mainWindow.webContents.send('win:state', { maximized: false }))

  if (process.argv.includes('--dev')) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }
}

app.whenReady().then(() => {
  bridgeProcess = createBridgeProcess()
  createWindow()
})

app.on('window-all-closed', () => {
  if (bridgeProcess) try { bridgeProcess.kill() } catch {}
  app.quit()
})

// ── IPC ──

ipcMain.handle('win:minimize', () => mainWindow?.minimize())
ipcMain.handle('win:maximize', () => {
  if (!mainWindow) return
  if (mainWindow.isMaximized()) mainWindow.unmaximize()
  else mainWindow.maximize()
})
ipcMain.handle('win:close', () => mainWindow?.close())
ipcMain.handle('win:isMaximized', () => mainWindow?.isMaximized() ?? false)

ipcMain.handle('dll:getClients', () => sendBridge('GetClients'))
ipcMain.handle('dll:execute', (_e, script, pids) => sendBridge('Execute', script, pids))
ipcMain.handle('dll:attach', () => sendBridge('Attach'))

ipcMain.handle('fs:readFile', async (_e, filePath) => {
  try { return { content: fs.readFileSync(filePath, 'utf-8') } }
  catch (err) { return { error: err.message } }
})

ipcMain.handle('fs:writeFile', async (_e, filePath, content) => {
  try {
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(filePath, content, 'utf-8')
    return { ok: true }
  } catch (err) { return { error: err.message } }
})

ipcMain.handle('fs:openDialog', async (_e, options) => dialog.showOpenDialog(mainWindow, options))
ipcMain.handle('fs:saveDialog', async (_e, options) => dialog.showSaveDialog(mainWindow, options))

ipcMain.handle('api:fetchScripts', async (_e, page) => {
  try {
    const resp = await fetch(`https://api.scriptblox.com/api/script/search?page=${page}`)
    return await resp.json()
  } catch (err) { return { error: err.message } }
})

ipcMain.handle('api:searchScripts', async (_e, query, page) => {
  try {
    const resp = await fetch(`https://api.scriptblox.com/api/script/search?q=${encodeURIComponent(query)}&page=${page}`)
    return await resp.json()
  } catch (err) { return { error: err.message } }
})
