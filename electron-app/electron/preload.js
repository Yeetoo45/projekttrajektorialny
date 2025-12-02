const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    startJava: () => ipcRenderer.invoke('java:start'),
    stopJava: () => ipcRenderer.invoke('java:stop'),
    readText: (path) => ipcRenderer.invoke('fs:readText', path),
    writeText: (path, content) => ipcRenderer.invoke('fs:writeText', path, content),
    listFiles: (path) => ipcRenderer.invoke('fs:listFiles', path),
    onJavaStdout: (callback) => ipcRenderer.on('java:stdout', (_event, value) => callback(value)),
    onJavaStderr: (callback) => ipcRenderer.on('java:stderr', (_event, value) => callback(value)),
    onJavaExit: (callback) => ipcRenderer.on('java:exit', (_event, value) => callback(value)),
});
