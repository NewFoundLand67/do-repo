import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('ipcRenderer', {
  invoke: (channel: string, ...args: any[]) => {
    // Whitelist channels for security
    const validChannels = [
      'db:get-conversations',
      'db:create-conversation',
      'db:get-messages',
      'db:add-message',
      'import:start',           // Add this
      'import:get-progress',    // Add this
      'import:cancel'           // Add this
    ];

    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, ...args);
    }
  },
  on: (channel: string, func: (...args: any[]) => void) => {
    const validChannels = ['import:progress'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => func(...args));
    }
  }
})