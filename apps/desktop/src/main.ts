import { app, BrowserWindow, dialog, powerSaveBlocker, shell } from 'electron'
import { join } from 'node:path'
import { startServer } from '@lumasync/server'

let win: BrowserWindow | null = null
let server: Awaited<ReturnType<typeof startServer>> | null = null

if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => { if (win?.isMinimized()) win.restore(); win?.focus() })
  app.whenReady().then(start).catch((e: Error) => {
    dialog.showErrorBox('LumaSync não abriu', e.message)
    app.quit()
  })
}

async function start(): Promise<void> {
  const root = app.getAppPath()
  server = await startServer({
    dataDir: join(app.getPath('userData'), 'dados'), uiDir: join(root, 'dist/ui'), workerPath: join(root, 'dist/worker.cjs'), version: app.getVersion(),
  })
  powerSaveBlocker.start('prevent-display-sleep')
  const origin = `http://localhost:${server.port}`
  win = new BrowserWindow({
    width: 1440, height: 940, minWidth: 380, minHeight: 640, backgroundColor: '#111418', autoHideMenuBar: true, title: 'LumaSync',
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false },
  })
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) void shell.openExternal(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', (e, url) => { if (new URL(url).origin !== origin) e.preventDefault() })
  win.on('closed', () => { win = null })
  await win.loadURL(origin)
}

app.on('window-all-closed', () => app.quit())
let closing = false
app.on('will-quit', (e) => {
  if (!server || closing) return
  closing = true
  e.preventDefault()
  // app.quit() is a no-op here when the quit came from a signal or the menu.
  const limit = new Promise((ok) => setTimeout(ok, 2000))
  void Promise.race([server.close(), limit]).finally(() => app.exit(0))
})
