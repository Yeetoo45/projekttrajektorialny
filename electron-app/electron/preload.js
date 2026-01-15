const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Java process control
    startJava: () => ipcRenderer.invoke('java:start'),
    stopJava: () => ipcRenderer.invoke('java:stop'),

    // File system
    readText: (path) => ipcRenderer.invoke('fs:readText', path),
    writeText: (path, content) => ipcRenderer.invoke('fs:writeText', path, content),
    listFiles: (path) => ipcRenderer.invoke('fs:listFiles', path),

    // Java process events
    onJavaStdout: (callback) => ipcRenderer.on('java:stdout', (_event, value) => callback(value)),
    onJavaStderr: (callback) => ipcRenderer.on('java:stderr', (_event, value) => callback(value)),
    onJavaExit: (callback) => ipcRenderer.on('java:exit', (_event, value) => callback(value)),

    // City Setup - OSM
    osmDownload: (url, filename) => ipcRenderer.invoke('osm:download', url, filename),

    // City Setup - ORS Configuration
    orsUpdateConfig: (osmFilename) => ipcRenderer.invoke('ors:updateConfig', osmFilename),

    // City Setup - Docker
    dockerBuild: () => ipcRenderer.invoke('docker:build'),
    dockerRun: (osmFilename) => ipcRenderer.invoke('docker:run', osmFilename),
    dockerStop: () => ipcRenderer.invoke('docker:stop'),
    dockerStatus: () => ipcRenderer.invoke('docker:status'),
    orsHealthCheck: () => ipcRenderer.invoke('ors:healthCheck'),

    // City Setup - Start Points
    startpointsGenerate: (lat, lon, count) => ipcRenderer.invoke('startpoints:generate', lat, lon, count),
});

