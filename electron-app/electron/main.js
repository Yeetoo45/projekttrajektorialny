const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const log = require('electron-log');
const fs = require('fs');

let mainWindow;
let javaProcess = null;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        title: 'Trajectory Generator',
        autoHideMenuBar: true,
        frame: false,
        titleBarStyle: 'hidden',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        }
    });

    // Remove any application menu (hides the top menu bar)
    Menu.setApplicationMenu(null);

    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    // Ensure title sticks even if the frontend tries to set it
    mainWindow.on('page-title-updated', (e) => {
        e.preventDefault();
        mainWindow.setTitle('Trajectory Generator');
    });
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        if (javaProcess) { try { javaProcess.kill(); } catch (e) { } }
        app.quit();
    }
});

// IPC Handlers

ipcMain.handle('java:start', async (_event, args) => {
    const repoRoot = path.resolve(__dirname, '../../'); // Go up from electron-app/electron/ to repo root
    // Check if target/trajectory-generator-jar.jar exists
    const jarPath = path.join(repoRoot, 'target', 'bts-trajectory-generator-0.0.1-SNAPSHOT-shaded.jar'); // Based on list_dir output

    let command = 'java';
    let commandArgs = [];

    if (fs.existsSync(jarPath)) {
        commandArgs = ['-jar', jarPath];
    } else {
        // Fallback to classes if jar not found (dev mode maybe?)
        // But user has a shaded jar in the list_dir output: bts-trajectory-generator-0.0.1-SNAPSHOT-shaded.jar
        // So we should use that.
        log.error('Jar file not found at: ' + jarPath);
        return { ok: false, error: 'Jar file not found' };
    }

    if (javaProcess) {
        try { javaProcess.kill(); } catch (e) { }
        javaProcess = null;
    }

    log.info(`Spawning java process: ${command} ${commandArgs.join(' ')} in ${repoRoot}`);

    javaProcess = spawn(command, commandArgs, {
        cwd: repoRoot,
        shell: false
    });

    javaProcess.stdout.on('data', (data) => {
        const msg = data.toString();
        log.info(msg);
        if (mainWindow) mainWindow.webContents.send('java:stdout', msg);
    });
    javaProcess.stderr.on('data', (data) => {
        const msg = data.toString();
        log.error(msg);
        if (mainWindow) mainWindow.webContents.send('java:stderr', msg);
    });
    javaProcess.on('close', (code) => {
        if (mainWindow) mainWindow.webContents.send('java:exit', code);
        javaProcess = null;
    });

    return { ok: true };
});

ipcMain.handle('java:stop', async () => {
    if (javaProcess) {
        try { javaProcess.kill(); } catch (e) { }
        javaProcess = null;
    }
    return { ok: true };
});

ipcMain.handle('fs:readText', async (_event, filePath) => {
    // filePath is relative to repo root
    const full = path.resolve(path.join(path.resolve(__dirname, '../../'), filePath));
    return fs.readFileSync(full, 'utf-8');
});

ipcMain.handle('fs:writeText', async (_event, filePath, content) => {
    const full = path.resolve(path.join(path.resolve(__dirname, '../../'), filePath));
    fs.writeFileSync(full, content, 'utf-8');
    return { ok: true };
});

ipcMain.handle('fs:listFiles', async (_event, dirPath) => {
    const full = path.resolve(path.join(path.resolve(__dirname, '../../'), dirPath));
    if (!fs.existsSync(full)) return [];
    return fs.readdirSync(full);
});
