import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args

    // Whitelist of allowed IPC channels for security
    const validChannels = [
      'dialog:openFolder',
      'chat:search',
      'import:start',
      'import:get-progress',
      'import:cancel',
      'session:reset',
      'db:get-conversations',
      'db:create-conversation',
      'db:get-messages',
      'db:add-message',
      'db:get-photos-by-ids',
      'db:get-recent-photos',
      'file:showInFolder'
    ]

    if (!validChannels.includes(channel)) {
      console.error(`[IPC Security] Blocked invalid channel: ${channel}`)
      return Promise.reject(new Error(`Invalid IPC channel: ${channel}`))
    }

    return ipcRenderer.invoke(channel, ...omit)
  },
})

// --------- Expose Electron-specific APIs ---------
contextBridge.exposeInMainWorld('electron', {
  // Show file in native OS file explorer
  showItemInFolder: (filePath: string): Promise<{ success: boolean; error?: string }> =>
    ipcRenderer.invoke('file:showInFolder', filePath),
})
