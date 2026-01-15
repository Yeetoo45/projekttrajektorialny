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
        frame: true,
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
        commandArgs = ['-Djava.net.preferIPv4Stack=true', '-Djava.net.useSystemProxies=false', '-Dhttp.nonProxyHosts="localhost|127.0.0.1|::1"', '-cp', jarPath, 'pl.edu.agh.aolesek.bts.trajectory.generator.app.AppStart'];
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

// ============== City Setup IPC Handlers ==============

const repoRoot = path.resolve(__dirname, '../../');
const https = require('https');
const http = require('http');

// Download OSM file from BBBike - with proper redirect handling
ipcMain.handle('osm:download', async (_event, url, filename) => {
    const filesDir = path.join(repoRoot, 'ors-data', 'files');
    const filePath = path.join(filesDir, filename);

    // Ensure directory exists
    if (!fs.existsSync(filesDir)) {
        fs.mkdirSync(filesDir, { recursive: true });
    }

    log.info(`Downloading OSM from ${url} to ${filePath}`);

    // Helper function to follow redirects properly
    const downloadWithRedirects = (downloadUrl, maxRedirects = 10) => {
        return new Promise((resolve, reject) => {
            if (maxRedirects <= 0) {
                reject(new Error('Too many redirects'));
                return;
            }

            const proto = downloadUrl.startsWith('https') ? https : http;

            const request = proto.get(downloadUrl, (response) => {
                // Handle redirects (301, 302, 303, 307, 308)
                if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                    let redirectUrl = response.headers.location;

                    // Handle relative redirects
                    if (redirectUrl.startsWith('/')) {
                        const urlObj = new URL(downloadUrl);
                        redirectUrl = `${urlObj.protocol}//${urlObj.host}${redirectUrl}`;
                    }

                    log.info(`Redirect ${response.statusCode} -> ${redirectUrl}`);

                    // Follow the redirect with correct protocol
                    downloadWithRedirects(redirectUrl, maxRedirects - 1)
                        .then(resolve)
                        .catch(reject);
                    return;
                }

                // Check for error status codes
                if (response.statusCode !== 200) {
                    reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
                    return;
                }

                // Success - pipe to file
                const file = fs.createWriteStream(filePath);
                response.pipe(file);

                file.on('finish', () => {
                    file.close();
                    // Verify file size
                    const stats = fs.statSync(filePath);
                    if (stats.size < 10000) {
                        log.warn(`Downloaded file is suspiciously small: ${stats.size} bytes`);
                    }
                    log.info(`Download complete: ${filename} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
                    resolve({ ok: true, path: filePath, size: stats.size });
                });

                file.on('error', (err) => {
                    fs.unlink(filePath, () => { });
                    reject(err);
                });
            });

            request.on('error', reject);

            request.setTimeout(300000, () => {
                request.destroy();
                reject(new Error('Download timeout (5 min)'));
            });
        });
    };

    try {
        const result = await downloadWithRedirects(url);
        return result;
    } catch (err) {
        fs.unlink(filePath, () => { });
        log.error(`Download error: ${err.message}`);
        return { ok: false, error: err.message };
    }
});

// Update ORS configuration files
ipcMain.handle('ors:updateConfig', async (_event, osmFilename) => {
    try {
        const configPath = path.join(repoRoot, 'ors-data', 'ors-config.yml');
        const dockerfilePath = path.join(repoRoot, 'Dockerfile.ors');

        // Update ors-config.yml
        const configContent = `ors:
  engine:
    source_file: /home/ors/files/${osmFilename}
    profile_default:
      build:
        source_file: /home/ors/files/${osmFilename}
    profiles:
      driving-car:
        enabled: true
      foot-walking:
        enabled: true
      cycling-regular:
        enabled: true
`;
        fs.writeFileSync(configPath, configContent, 'utf-8');
        log.info(`Updated ors-config.yml for ${osmFilename}`);

        // Update Dockerfile.ors
        const dockerContent = `FROM openrouteservice/openrouteservice:latest

# Copy OSM file
COPY ors-data/files/${osmFilename} /home/ors/files/${osmFilename}

# Copy configuration
COPY ors-data/ors-config.yml /home/ors/config/ors-config.yml

# Remove prebuilt graphs and default file
RUN rm -rf /home/ors/graphs/* && rm -f /home/ors/files/example-heidelberg.test.pbf
`;
        fs.writeFileSync(dockerfilePath, dockerContent, 'utf-8');
        log.info(`Updated Dockerfile.ors for ${osmFilename}`);

        return { ok: true };
    } catch (err) {
        log.error(`Config update error: ${err.message}`);
        return { ok: false, error: err.message };
    }
});

// Build Docker image
ipcMain.handle('docker:build', async () => {
    return new Promise((resolve) => {
        log.info('Starting Docker build...');

        const docker = spawn('docker', ['build', '-f', 'Dockerfile.ors', '-t', 'ors-city', '.'], {
            cwd: repoRoot,
            shell: true
        });

        let output = '';
        docker.stdout.on('data', (data) => {
            output += data.toString();
            log.info(data.toString());
        });
        docker.stderr.on('data', (data) => {
            output += data.toString();
            log.info(data.toString());
        });

        docker.on('close', (code) => {
            if (code === 0) {
                log.info('Docker build complete');
                resolve({ ok: true });
            } else {
                log.error(`Docker build failed with code ${code}`);
                resolve({ ok: false, error: `Build failed with code ${code}`, output });
            }
        });

        docker.on('error', (err) => {
            log.error(`Docker build error: ${err.message}`);
            resolve({ ok: false, error: err.message });
        });
    });
});

// Run Docker container
ipcMain.handle('docker:run', async (_event, osmFilename) => {
    return new Promise((resolve) => {
        // First, try to stop and remove existing container
        const cleanup = spawn('docker', ['rm', '-f', 'ors-city-container'], {
            cwd: repoRoot,
            shell: true
        });

        cleanup.on('close', () => {
            log.info('Starting new container...');

            // Prepare persistent graphs directory
            let svArgs = [];
            if (osmFilename) {
                const graphsDir = path.join(repoRoot, 'ors-data', 'graphs', osmFilename);
                if (!fs.existsSync(graphsDir)) {
                    fs.mkdirSync(graphsDir, { recursive: true });
                }
                log.info(`Mounting persistent graphs from: ${graphsDir}`);
                // Mount volume: host_path:container_path
                svArgs = ['-v', `${graphsDir}:/home/ors/graphs`];
            } else {
                log.warn('No OSM filename provided, graphs will not be persisted.');
            }

            const docker = spawn('docker', [
                'run', '-d',
                '-p', '8090:8082',
                '--name', 'ors-city-container',
                // Increase Java Heap Size to 4GB to handle large cities
                '-e', '"JAVA_OPTS=-Djava.awt.headless=true -server -XX:TargetSurvivorRatio=75 -XX:SurvivorRatio=64 -XX:MaxTenuringThreshold=3 -XX:+UseG1GC -Xms2g -Xmx4g"',
                ...svArgs,
                'ors-city'
            ], {
                cwd: repoRoot,
                shell: true
            });

            let containerId = '';
            docker.stdout.on('data', (data) => {
                containerId = data.toString().trim();
            });

            docker.on('close', (code) => {
                if (code === 0) {
                    log.info(`Container started: ${containerId}`);
                    resolve({ ok: true, containerId });
                } else {
                    log.error(`Docker run failed with code ${code}`);
                    resolve({ ok: false, error: `Run failed with code ${code}` });
                }
            });

            docker.on('error', (err) => {
                log.error(`Docker run error: ${err.message}`);
                resolve({ ok: false, error: err.message });
            });
        });
    });
});

// Stop Docker container
ipcMain.handle('docker:stop', async () => {
    return new Promise((resolve) => {
        const docker = spawn('docker', ['rm', '-f', 'ors-city-container'], {
            cwd: repoRoot,
            shell: true
        });

        docker.on('close', (code) => {
            resolve({ ok: code === 0 });
        });

        docker.on('error', (err) => {
            resolve({ ok: false, error: err.message });
        });
    });
});

// Check Docker container status
ipcMain.handle('docker:status', async () => {
    return new Promise((resolve) => {
        const docker = spawn('docker', ['ps', '--filter', 'name=ors-city-container', '--format', '{{.Names}}'], {
            cwd: repoRoot,
            shell: true
        });

        let output = '';
        docker.stdout.on('data', (data) => {
            output += data.toString();
        });

        docker.on('close', () => {
            const running = output.trim().includes('ors-city-container');
            resolve({ running, containerName: running ? 'ors-city-container' : null });
        });

        docker.on('error', () => {
            resolve({ running: false, containerName: null });
        });
    });
});

// Check ORS health status
ipcMain.handle('ors:healthCheck', async () => {
    return new Promise((resolve) => {
        const req = http.get('http://localhost:8090/ors/v2/health', (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const health = JSON.parse(data);
                    // ORS returns status: "ready" when fully initialized
                    const ready = health.status === 'ready';
                    log.info(`ORS health check: ${health.status}`);
                    resolve({ ready, status: health.status, raw: health });
                } catch (e) {
                    resolve({ ready: false, status: 'parsing_error', error: e.message });
                }
            });
        });

        req.on('error', (err) => {
            log.info(`ORS health check failed: ${err.message}`);
            resolve({ ready: false, status: 'unreachable', error: err.message });
        });

        req.setTimeout(5000, () => {
            req.destroy();
            resolve({ ready: false, status: 'timeout' });
        });
    });
});

// Generate start points around city center
ipcMain.handle('startpoints:generate', async (_event, centerLat, centerLon, count) => {
    try {
        const points = [];
        const radius = 0.02; // ~2km radius

        for (let i = 0; i < count; i++) {
            // Random point within radius
            const angle = Math.random() * 2 * Math.PI;
            const r = Math.sqrt(Math.random()) * radius;
            const lat = (centerLat + r * Math.cos(angle)).toFixed(4);
            const lon = (centerLon + r * Math.sin(angle)).toFixed(4);
            points.push(`${lat};${lon}`);
        }

        const content = points.join('\n') + '\n';
        const filePath = path.join(repoRoot, 'startpoints.txt');
        fs.writeFileSync(filePath, content, 'utf-8');

        log.info(`Generated ${count} start points around ${centerLat}, ${centerLon}`);

        // Update profiles with new start locations
        const profilesDir = path.join(repoRoot, 'profiles');
        if (fs.existsSync(profilesDir)) {
            const profileFiles = fs.readdirSync(profilesDir).filter(file => file.endsWith('.json'));

            for (const file of profileFiles) {
                try {
                    const profilePath = path.join(profilesDir, file);
                    const profileData = JSON.parse(fs.readFileSync(profilePath, 'utf-8'));

                    // Generate a random point for this profile
                    const pAngle = Math.random() * 2 * Math.PI;
                    const pR = Math.sqrt(Math.random()) * radius;
                    const pLat = parseFloat((centerLat + pR * Math.cos(pAngle)).toFixed(6));
                    const pLon = parseFloat((centerLon + pR * Math.sin(pAngle)).toFixed(6));

                    profileData.placeOfDeparture = {
                        lat: pLat,
                        lon: pLon
                    };

                    fs.writeFileSync(profilePath, JSON.stringify(profileData, null, 2), 'utf-8');
                    log.info(`Updated start point for profile ${file}`);
                } catch (pErr) {
                    log.error(`Failed to update profile ${file}: ${pErr.message}`);
                }
            }
        }

        return { ok: true, count };
    } catch (err) {
        log.error(`Start points generation error: ${err.message}`);
        return { ok: false, error: err.message };
    }
});
