import { contextBridge, ipcRenderer } from 'electron'

/**
 * Complete IPC Renderer API for Halum
 * Exposes all necessary channels for chat, import, database, and file operations
 */
const ipcRendererAPI = {
    // Invoke methods (request-response pattern)
    invoke: (channel: string, ...args: any[]) => {
        // Whitelist of allowed IPC channels for security
        const validChannels = [
            // Dialog operations
            'dialog:openFolder',

            // Chat operations
            'chat:search',

            // Import operations
            'import:start',
            'import:get-progress',
            'import:cancel',

            // Database - Conversations
            'db:get-conversations',
            'db:create-conversation',

            // Database - Messages
            'db:get-messages',
            'db:add-message',

            // Database - Photos
            'db:get-recent-photos',
            'db:get-photo-count',
            'db:get-photos-by-ids',

            // Session operations
            'session:reset',

            // File operations
            'file:showInFolder'
        ];

        if (validChannels.includes(channel)) {
            return ipcRenderer.invoke(channel, ...args);
        } else {
            console.warn(`[Preload] Blocked IPC invoke to unauthorized channel: ${channel}`);
            return Promise.reject(new Error(`Unauthorized IPC channel: ${channel}`));
        }
    },

    // Event listeners (pub-sub pattern)
    on: (channel: string, callback: (...args: any[]) => void) => {
        const validChannels = [
            'import:progress',
            'main-process-message'
        ];

        if (validChannels.includes(channel)) {
            const subscription = (_event: any, ...args: any[]) => callback(...args);
            ipcRenderer.on(channel, subscription);
            return subscription;
        } else {
            console.warn(`[Preload] Blocked IPC listener on unauthorized channel: ${channel}`);
        }
    },

    // Remove event listener
    off: (channel: string, callback?: (...args: any[]) => void) => {
        const validChannels = [
            'import:progress',
            'main-process-message'
        ];

        if (validChannels.includes(channel)) {
            if (callback) {
                ipcRenderer.removeListener(channel, callback);
            } else {
                ipcRenderer.removeAllListeners(channel);
            }
        }
    },

    // Send (one-way message)
    send: (channel: string, ...args: any[]) => {
        const validChannels = ['ping'];

        if (validChannels.includes(channel)) {
            ipcRenderer.send(channel, ...args);
        } else {
            console.warn(`[Preload] Blocked IPC send to unauthorized channel: ${channel}`);
        }
    }
};

// Custom high-level APIs for convenience
const api = {
    // Photo operations
    getRecentPhotos: () => ipcRenderer.invoke('db:get-recent-photos'),
    getPhotoCount: () => ipcRenderer.invoke('db:get-photo-count'),

    // Import operations
    startImport: (folderPath: string) => ipcRenderer.invoke('import:start', folderPath),
    getImportProgress: () => ipcRenderer.invoke('import:get-progress'),
    cancelImport: () => ipcRenderer.invoke('import:cancel'),

    // Chat operations
    searchPhotos: (query: string, context?: any) => ipcRenderer.invoke('chat:search', query, context),

    // Dialog operations
    openFolderDialog: () => ipcRenderer.invoke('dialog:openFolder'),

    // File operations
    showInFolder: (path: string) => ipcRenderer.invoke('file:showInFolder', path)
};

// Expose APIs to renderer process
if (process.contextIsolated) {
    try {
        // Expose electron API with file operations
        contextBridge.exposeInMainWorld('electron', {
            showItemInFolder: (path: string) => ipcRenderer.invoke('file:showInFolder', path)
        });

        // Expose IPC renderer API
        contextBridge.exposeInMainWorld('ipcRenderer', ipcRendererAPI);

        // Expose high-level API
        contextBridge.exposeInMainWorld('api', api);

        console.log('[Preload] APIs exposed successfully');
    } catch (error) {
        console.error('[Preload] Failed to expose APIs:', error);
    }
} else {
    // Fallback for non-isolated context (not recommended for production)
    // @ts-ignore
    window.electron = {
        showItemInFolder: (path: string) => ipcRenderer.invoke('file:showInFolder', path)
    };
    // @ts-ignore
    window.ipcRenderer = ipcRendererAPI;
    // @ts-ignore
    window.api = api;
}
