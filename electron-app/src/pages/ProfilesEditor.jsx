import React, { useState, useEffect } from 'react';

const ProfilesEditor = () => {
    const [files, setFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadFiles();
    }, []);

    const loadFiles = async () => {
        try {
            setLoading(true);
            const fileList = await window.electronAPI.listFiles('profiles');
            setFiles(fileList.filter(f => f.endsWith('.json')));
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Failed to load profiles.');
        } finally {
            setLoading(false);
        }
    };

    const selectFile = async (fileName) => {
        try {
            setLoading(true);
            setSelectedFile(fileName);
            const text = await window.electronAPI.readText(`profiles/${fileName}`);
            // Format JSON for better readability
            try {
                const json = JSON.parse(text);
                setContent(JSON.stringify(json, null, 2));
            } catch (e) {
                setContent(text);
            }
            setError(null);
        } catch (err) {
            console.error(err);
            setError(`Failed to load ${fileName}`);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!selectedFile) return;
        try {
            setSaving(true);
            // Validate JSON
            JSON.parse(content);
            await window.electronAPI.writeText(`profiles/${selectedFile}`, content);
        } catch (err) {
            console.error(err);
            setError('Invalid JSON content. Please fix errors before saving.');
            return;
        } finally {
            setSaving(false);
        }
    };

    const handleCreate = async () => {
        const name = prompt('Enter profile name (e.g. NewProfile):');
        if (!name) return;
        const fileName = name.endsWith('.json') ? name : `${name}.json`;
        const defaultContent = JSON.stringify({
            fullName: name.replace('.json', ''),
            id: Math.random().toString(36).substr(2, 5),
            interests: [],
            materialStatus: "C",
            prefferedTransportModes: [],
            preferences: {},
            placeOfDeparture: { lat: 48.0, lon: 16.0 },
            maxRange: 3000
        }, null, 2);

        try {
            await window.electronAPI.writeText(`profiles/${fileName}`, defaultContent);
            await loadFiles();
            selectFile(fileName);
        } catch (err) {
            setError('Failed to create profile.');
        }
    };

    return (
        <div className="flex h-[calc(100vh-100px)] gap-6">
            {/* Sidebar List */}
            <div className="w-1/3 bg-gray-800 rounded-xl shadow-lg border border-gray-700 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-800/50 backdrop-blur">
                    <h2 className="text-xl font-bold text-white">Profiles</h2>
                    <button
                        onClick={handleCreate}
                        className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-sm font-medium transition-colors"
                    >
                        + New
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {files.map(file => (
                        <button
                            key={file}
                            onClick={() => selectFile(file)}
                            className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${selectedFile === file
                                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                                    : 'text-gray-300 hover:bg-gray-700'
                                }`}
                        >
                            {file}
                        </button>
                    ))}
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex-1 bg-gray-800 rounded-xl shadow-lg border border-gray-700 flex flex-col overflow-hidden">
                {selectedFile ? (
                    <>
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-800/50 backdrop-blur">
                            <h2 className="text-xl font-bold text-white">{selectedFile}</h2>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className={`px-6 py-2 rounded-lg font-medium transition-all ${saving
                                        ? 'bg-gray-600 cursor-not-allowed'
                                        : 'bg-blue-600 hover:bg-blue-500 shadow-lg hover:shadow-blue-500/30'
                                    }`}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                        {error && (
                            <div className="p-2 bg-red-500/10 border-b border-red-500/30 text-red-400 text-sm text-center">
                                {error}
                            </div>
                        )}
                        <div className="flex-1 p-0">
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className="w-full h-full bg-gray-900 text-gray-300 font-mono p-4 outline-none resize-none text-sm"
                                spellCheck="false"
                            />
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        Select a profile to edit
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfilesEditor;
