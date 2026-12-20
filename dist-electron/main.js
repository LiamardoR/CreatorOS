import { app, BrowserWindow, ipcMain, Menu, session } from 'electron';
import { join } from 'node:path';
import { registerConnection } from './connection.js';
const dev = !app.isPackaged && process.argv.includes('--dev');
app.setName('CreatorOS');
app.setAppUserModelId('studio.creatoros.desktop');
const createWindow = () => {
    const window = new BrowserWindow({
        width: 1440,
        height: 980,
        minWidth: 940,
        minHeight: 680,
        title: 'CreatorOS',
        backgroundColor: '#101012',
        show: false,
        icon: join(app.getAppPath(), dev ? 'public' : 'dist', 'creatoros.ico'),
        titleBarStyle: 'hidden',
        titleBarOverlay: { color: '#101012', symbolColor: '#c9c9d1', height: 56 },
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            preload: join(import.meta.dirname, 'preload.cjs'),
        },
    });
    ipcMain.handle('appearance:light', (event, light) => {
        if (typeof light !== 'boolean' ||
            event.sender !== window.webContents ||
            event.senderFrame !== window.webContents.mainFrame)
            return;
        const color = light ? '#f7f8fc' : '#101012';
        window.setBackgroundColor(color);
        if (process.platform === 'win32')
            window.setTitleBarOverlay({ color, symbolColor: light ? '#47475b' : '#c9c9d1', height: 56 });
    });
    window.once('closed', () => ipcMain.removeHandler('appearance:light'));
    window.once('ready-to-show', () => window.show());
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.webContents.on('will-navigate', (event) => event.preventDefault());
    if (dev)
        void window.loadURL('http://127.0.0.1:5173');
    else
        void window.loadFile(join(app.getAppPath(), 'dist', 'index.html'));
};
if (!app.requestSingleInstanceLock()) {
    app.quit();
}
else {
    app.on('second-instance', () => {
        const win = BrowserWindow.getAllWindows()[0];
        if (win?.isMinimized())
            win.restore();
        win?.focus();
    });
    app.whenReady().then(() => {
        Menu.setApplicationMenu(null);
        registerConnection(dev);
        session.defaultSession.setPermissionRequestHandler((_webContents, _permission, reply) => reply(false));
        createWindow();
    });
    app.on('window-all-closed', () => app.quit());
}
