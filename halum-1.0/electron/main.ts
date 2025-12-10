import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import { getImportService } from './services/ImportService'
import { getDatabaseService } from './services/DatabaseService'
import { getChatService } from './services/ChatService'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      webSecurity: false, // Allow loading local files via file:// protocol
      nodeIntegration: false, // Keep disabled for security
      contextIsolation: true, // Keep enabled for security
    },
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// IPC handler for folder picker
ipcMain.handle('dialog:openFolder', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory']
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  return result.filePaths[0];
});

// IPC handler for showing file in native OS file explorer
ipcMain.handle('file:showInFolder', async (_event, filePath: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // Security validation
    if (!filePath || typeof filePath !== 'string') {
      return { success: false, error: 'Invalid file path provided' };
    }

    // Resolve to absolute path
    const absolutePath = path.resolve(filePath);

    // Verify file exists
    if (!fs.existsSync(absolutePath)) {
      return { success: false, error: `File not found: ${absolutePath}` };
    }

    // Verify it's a file, not a directory
    const stats = fs.statSync(absolutePath);
    if (!stats.isFile()) {
      return { success: false, error: 'Path is not a file' };
    }

    // Open in native file explorer (cross-platform)
    shell.showItemInFolder(absolutePath);

    return { success: true };
  } catch (error) {
    console.error('[file:showInFolder] Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
});

// IPC handler for session reset
ipcMain.handle('session:reset', async () => {
  try {
    console.log('🔄 Resetting session...');

    // Clear database
    const dbService = getDatabaseService();
    dbService.clearAllPhotos();

    console.log('✅ Session reset complete');
    return { success: true };
  } catch (error) {
    console.error('❌ Session reset failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})



app.whenReady().then(() => {
  // Initialize Services with error handling
  try {
    getDatabaseService();
    console.log('✅ Database service initialized');
  } catch (error) {
    console.error('❌ Failed to initialize database service:', error);
  }

  try {
    getImportService();
    console.log('✅ Import service initialized');
  } catch (error) {
    console.error('❌ Failed to initialize import service:', error);
  }

  try {
    getChatService();
    console.log('✅ Chat service initialized');
  } catch (error) {
    console.error('❌ Failed to initialize chat service:', error);
  }

  createWindow()
})
