const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

// Redirect GPU cache to a writable temp folder
const cachePath = path.join(app.getPath("temp"), "ubp-electron-cache");
if (!fs.existsSync(cachePath)) fs.mkdirSync(cachePath, { recursive: true });
app.setPath("userData", cachePath);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadURL('http://localhost:3001');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {}); // keep alive (tray later)
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});