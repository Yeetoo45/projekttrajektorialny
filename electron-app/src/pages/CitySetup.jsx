import React, { useState, useEffect, useMemo, useRef } from 'react';
import EUROPEAN_CITIES, { getDownloadUrl, getOsmFilename } from '../data/europeanCities';

const CitySetup = () => {
    const [selectedCity, setSelectedCity] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [status, setStatus] = useState('idle'); // idle, downloading, configuring, building, running, ready, error
    const [progress, setProgress] = useState(0);
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState(null);
    const [dockerStatus, setDockerStatus] = useState(null);
    const [numStartPoints, setNumStartPoints] = useState(10);
    const [orsHealth, setOrsHealth] = useState({ ready: false, status: 'unknown' });
    const [isMonitoring, setIsMonitoring] = useState(false);
    const healthCheckInterval = useRef(null);

    // Filter cities based on search
    const filteredCities = useMemo(() => {
        if (!searchTerm) return EUROPEAN_CITIES;
        const term = searchTerm.toLowerCase();
        return EUROPEAN_CITIES.filter(city =>
            city.name.toLowerCase().includes(term) ||
            city.country.toLowerCase().includes(term)
        );
    }, [searchTerm]);

    // Add log message
    const addLog = (message, type = 'info') => {
        const timestamp = new Date().toLocaleTimeString();
        setLogs(prev => [...prev, { timestamp, message, type }]);
    };

    // Check Docker status on mount
    useEffect(() => {
        checkDockerStatus();
        // Cleanup interval on unmount
        return () => {
            if (healthCheckInterval.current) {
                clearInterval(healthCheckInterval.current);
            }
        };
    }, []);

    const checkDockerStatus = async () => {
        try {
            const result = await window.electronAPI.dockerStatus();
            setDockerStatus(result);
            if (result.running) {
                // Start health monitoring if container is running
                startHealthMonitoring();
            }
        } catch (err) {
            console.log('Docker status check failed:', err);
        }
    };

    // Health monitoring
    const startHealthMonitoring = () => {
        if (healthCheckInterval.current) return; // Already monitoring

        setIsMonitoring(true);
        addLog('Starting ORS health monitoring...', 'info');

        const checkHealth = async () => {
            try {
                const health = await window.electronAPI.orsHealthCheck();
                setOrsHealth(health);

                if (health.ready) {
                    // ORS is ready!
                    clearInterval(healthCheckInterval.current);
                    healthCheckInterval.current = null;
                    setIsMonitoring(false);
                    setStatus('ready');
                    addLog('🎉 ORS is fully initialized and ready!', 'success');

                    // Show browser notification
                    if (Notification.permission === 'granted') {
                        new Notification('ORS Ready!', {
                            body: 'OpenRouteService is fully initialized. You can now generate trajectories.',
                            icon: '🗺️'
                        });
                    }
                }
            } catch (err) {
                console.log('Health check error:', err);
            }
        };

        // Check immediately
        checkHealth();

        // Then check every 10 seconds
        healthCheckInterval.current = setInterval(checkHealth, 10000);
    };

    const stopHealthMonitoring = () => {
        if (healthCheckInterval.current) {
            clearInterval(healthCheckInterval.current);
            healthCheckInterval.current = null;
        }
        setIsMonitoring(false);
    };

    // Download OSM data
    const handleDownload = async () => {
        if (!selectedCity) return;

        setStatus('downloading');
        setProgress(0);
        setError(null);
        addLog(`Starting download for ${selectedCity.name}...`);

        try {
            const url = getDownloadUrl(selectedCity);
            const filename = getOsmFilename(selectedCity);

            addLog(`URL: ${url}`);
            const result = await window.electronAPI.osmDownload(url, filename);

            if (result.ok) {
                setProgress(33);
                addLog(`Downloaded ${filename} successfully`, 'success');
                await handleConfigure(filename);
            } else {
                throw new Error(result.error || 'Download failed');
            }
        } catch (err) {
            setError(err.message);
            setStatus('error');
            addLog(`Error: ${err.message}`, 'error');
        }
    };

    // Configure ORS
    const handleConfigure = async (filename) => {
        setStatus('configuring');
        addLog('Updating ORS configuration...');

        try {
            const result = await window.electronAPI.orsUpdateConfig(filename);
            if (result.ok) {
                setProgress(50);
                addLog('Configuration updated', 'success');
                await handleBuild();
            } else {
                throw new Error(result.error || 'Configuration update failed');
            }
        } catch (err) {
            setError(err.message);
            setStatus('error');
            addLog(`Error: ${err.message}`, 'error');
        }
    };

    // Build Docker image
    const handleBuild = async () => {
        setStatus('building');
        addLog('Building Docker image (this may take a few minutes)...');

        try {
            const result = await window.electronAPI.dockerBuild();
            if (result.ok) {
                setProgress(75);
                addLog('Docker image built successfully', 'success');
                await handleRun();
            } else {
                throw new Error(result.error || 'Docker build failed');
            }
        } catch (err) {
            setError(err.message);
            setStatus('error');
            addLog(`Error: ${err.message}`, 'error');
        }
    };

    // Run Docker container
    const handleRun = async () => {
        setStatus('running');
        addLog('Starting ORS container...');

        try {
            const filename = getOsmFilename(selectedCity);
            const result = await window.electronAPI.dockerRun(filename);
            if (result.ok) {
                addLog('Container started. Building routing graphs (this takes 5-15 min)...', 'info');
                setProgress(85);
                setStatus('initializing');

                // Generate start points
                await generateStartPoints();

                // Request notification permission
                if (Notification.permission === 'default') {
                    await Notification.requestPermission();
                }

                // Start health monitoring
                startHealthMonitoring();
            } else {
                throw new Error(result.error || 'Docker run failed');
            }
        } catch (err) {
            setError(err.message);
            setStatus('error');
            addLog(`Error: ${err.message}`, 'error');
        }
    };

    // Generate start points for selected city
    const generateStartPoints = async () => {
        if (!selectedCity) return;

        addLog(`Generating ${numStartPoints} start points for ${selectedCity.name}...`);

        try {
            const result = await window.electronAPI.startpointsGenerate(
                selectedCity.lat,
                selectedCity.lon,
                numStartPoints
            );

            if (result.ok) {
                addLog(`Generated ${numStartPoints} start points around city center`, 'success');
            }
        } catch (err) {
            addLog(`Warning: Could not generate start points: ${err.message}`, 'warning');
        }
    };

    // Stop container
    const handleStop = async () => {
        try {
            addLog('Stopping container...');
            const result = await window.electronAPI.dockerStop();
            if (result.ok) {
                addLog('Container stopped', 'success');
                setStatus('idle');
                setDockerStatus(null);
            }
        } catch (err) {
            addLog(`Error stopping container: ${err.message}`, 'error');
        }
    };

    const getStatusColor = () => {
        switch (status) {
            case 'ready': return 'text-green-400';
            case 'error': return 'text-red-400';
            case 'idle': return 'text-gray-400';
            case 'initializing': return 'text-yellow-400';
            default: return 'text-blue-400';
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'idle': return 'Ready to setup';
            case 'downloading': return 'Downloading OSM data...';
            case 'configuring': return 'Updating configuration...';
            case 'building': return 'Building Docker image...';
            case 'running': return 'Starting container...';
            case 'initializing': return `Building routing graphs... (${orsHealth.status})`;
            case 'ready': return 'ORS Ready!';
            case 'error': return 'Error occurred';
            default: return status;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                <h1 className="text-2xl font-bold mb-2">City Setup</h1>
                <p className="text-gray-400">Select a city to download OSM data and configure the routing service.</p>
            </div>

            {/* City Selection */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                <h2 className="text-lg font-semibold mb-4">1. Select City</h2>

                {/* Search */}
                <input
                    type="text"
                    placeholder="Search cities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 mb-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />

                {/* City Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-64 overflow-y-auto">
                    {filteredCities.slice(0, 50).map((city) => (
                        <button
                            key={city.name}
                            onClick={() => setSelectedCity(city)}
                            className={`p-3 rounded-lg text-left transition-all ${selectedCity?.name === city.name
                                ? 'bg-blue-600 border-blue-500'
                                : 'bg-gray-900 border-gray-700 hover:border-gray-600'
                                } border`}
                        >
                            <div className="font-medium text-sm">{city.name}</div>
                            <div className="text-xs text-gray-400">{city.country}</div>
                            <div className="text-xs text-gray-500">{(city.population / 1000000).toFixed(1)}M</div>
                        </button>
                    ))}
                </div>

                {filteredCities.length > 50 && (
                    <p className="text-sm text-gray-500 mt-2">
                        Showing 50 of {filteredCities.length} cities. Use search to find more.
                    </p>
                )}
            </div>

            {/* Selected City Info */}
            {selectedCity && (
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <h2 className="text-lg font-semibold mb-4">2. Configuration</h2>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <p className="text-gray-400 text-sm">Selected City</p>
                            <p className="text-xl font-bold">{selectedCity.name}, {selectedCity.country}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm">Population</p>
                            <p className="text-xl font-bold">{selectedCity.population.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm">Coordinates</p>
                            <p className="font-mono">{selectedCity.lat.toFixed(4)}, {selectedCity.lon.toFixed(4)}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm">Start Points</p>
                            <input
                                type="number"
                                min="5"
                                max="50"
                                value={numStartPoints}
                                onChange={(e) => setNumStartPoints(parseInt(e.target.value) || 10)}
                                className="w-20 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-white"
                            />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                        <button
                            onClick={handleDownload}
                            disabled={status !== 'idle' && status !== 'error'}
                            className={`px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-all ${status === 'idle' || status === 'error'
                                ? 'bg-blue-600 hover:bg-blue-500'
                                : 'bg-gray-700 cursor-not-allowed'
                                }`}
                        >
                            <i className="fa-solid fa-download"></i>
                            Setup City
                        </button>

                        {status === 'ready' && (
                            <button
                                onClick={handleStop}
                                className="px-6 py-3 rounded-lg font-medium bg-red-600 hover:bg-red-500 flex items-center gap-2"
                            >
                                <i className="fa-solid fa-stop"></i>
                                Stop Container
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Status & Progress */}
            {status !== 'idle' && (
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold">3. Status</h2>
                        <span className={`font-medium ${getStatusColor()}`}>
                            {getStatusText()}
                        </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
                        <div
                            className={`h-3 rounded-full transition-all duration-500 ${status === 'error' ? 'bg-red-500' : 'bg-blue-500'
                                }`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    {/* Logs */}
                    <div className="bg-gray-900 rounded-lg p-4 max-h-48 overflow-y-auto font-mono text-sm">
                        {logs.map((log, i) => (
                            <div
                                key={i}
                                className={`mb-1 ${log.type === 'error' ? 'text-red-400' :
                                    log.type === 'success' ? 'text-green-400' :
                                        log.type === 'warning' ? 'text-yellow-400' :
                                            'text-gray-400'
                                    }`}
                            >
                                <span className="text-gray-600">[{log.timestamp}]</span> {log.message}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Error Display */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400">
                    <strong>Error:</strong> {error}
                </div>
            )}
        </div>
    );
};

export default CitySetup;
