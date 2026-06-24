const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('moss', {
  window: {
    minimize: () => ipcRenderer.invoke('win:minimize'),
    maximize: () => ipcRenderer.invoke('win:maximize'),
    close: () => ipcRenderer.invoke('win:close'),
    isMaximized: () => ipcRenderer.invoke('win:isMaximized'),
    onStateChange: (cb) => ipcRenderer.on('win:state', (_e, state) => cb(state)),
  },
  dll: {
    getClients: () => ipcRenderer.invoke('dll:getClients'),
    execute: (script, pids) => ipcRenderer.invoke('dll:execute', script, pids),
    attach: () => ipcRenderer.invoke('dll:attach'),
  },
  fs: {
    readFile: (path) => ipcRenderer.invoke('fs:readFile', path),
    writeFile: (path, content) => ipcRenderer.invoke('fs:writeFile', path, content),
    openDialog: (opts) => ipcRenderer.invoke('fs:openDialog', opts),
    saveDialog: (opts) => ipcRenderer.invoke('fs:saveDialog', opts),
  },
  api: {
    fetchScripts: (page) => ipcRenderer.invoke('api:fetchScripts', page),
    searchScripts: (query, page) => ipcRenderer.invoke('api:searchScripts', query, page),
  },
})
