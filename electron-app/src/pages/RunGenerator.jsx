import React, { useState, useEffect, useRef } from 'react';

const RunGenerator = () => {
    const [running, setRunning] = useState(false);
    const [logs, setLogs] = useState([]);
    const logsEndRef = useRef(null);

    useEffect(() => {
        window.electronAPI.onJavaStdout((msg) => {
            addLog(msg, 'info');
        });
        window.electronAPI.onJavaStderr((msg) => {
            addLog(msg, 'error');
        });
        window.electronAPI.onJavaExit((code) => {
            addLog(`Process exited with code ${code}`, code === 0 ? 'success' : 'error');
            setRunning(false);
        });

        return () => {
            // Cleanup listeners if needed (electronAPI implementation handles this?)
            // In a real app we might need to remove listeners
        };
    }, []);

    const addLog = (msg, type) => {
        setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg, type }]);
    };

    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const handleRun = async () => {
        setLogs([]);
        setRunning(true);
        addLog('Starting generator process...', 'info');
        await window.electronAPI.startJava();
    };

    const handleStop = async () => {
        await window.electronAPI.stopJava();
        addLog('Stopping process...', 'warning');
    };

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col gap-6">
            <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-6 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-white">Run Generator</h2>
                    <p className="text-gray-400 text-sm mt-1">Execute the trajectory generation process</p>
                </div>
                <div className="flex gap-4">
                    {!running ? (
                        <button
                            onClick={handleRun}
                            className="px-8 py-3 rounded-lg font-bold bg-green-600 hover:bg-green-500 shadow-lg hover:shadow-green-500/30 transition-all flex items-center"
                        >
                            <span className="mr-2"><i className="fa-solid fa-play"></i></span> Run Generator
                        </button>
                    ) : (
                        <button
                            onClick={handleStop}
                            className="px-8 py-3 rounded-lg font-bold bg-red-600 hover:bg-red-500 shadow-lg hover:shadow-red-500/30 transition-all flex items-center animate-pulse"
                        >
                            <span className="mr-2"><i className="fa-solid fa-stop"></i></span> Stop Process
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 bg-gray-950 rounded-xl shadow-inner border border-gray-800 overflow-hidden flex flex-col font-mono text-sm">
                <div className="bg-gray-900 px-4 py-2 border-b border-gray-800 text-xs font-semibold text-gray-500 uppercase flex justify-between">
                    <span>Console Output</span>
                    <button onClick={() => setLogs([])} className="hover:text-white">Clear</button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-1">
                    {logs.length === 0 && (
                        <div className="text-gray-600 italic text-center mt-10">Ready to start...</div>
                    )}
                    {logs.map((log, i) => (
                        <div key={i} className={`flex gap-3 ${log.type === 'error' ? 'text-red-400' :
                            log.type === 'success' ? 'text-green-400' :
                                log.type === 'warning' ? 'text-yellow-400' :
                                    'text-gray-300'
                            }`}>
                            <span className="text-gray-600 shrink-0">[{log.time}]</span>
                            <span className="break-all whitespace-pre-wrap">{log.msg}</span>
                        </div>
                    ))}
                    <div ref={logsEndRef} />
                </div>
            </div>
        </div>
    );
};

export default RunGenerator;
