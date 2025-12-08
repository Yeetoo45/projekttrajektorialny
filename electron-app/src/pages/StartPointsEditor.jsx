import React, { useState, useEffect } from 'react';

const StartPointsEditor = () => {
    const [points, setPoints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadPoints();
    }, []);

    const loadPoints = async () => {
        try {
            setLoading(true);
            const text = await window.electronAPI.readText('startpoints.txt');
            const parsedPoints = text.split('\n')
                .filter(line => line.trim())
                .map(line => {
                    const [lat, lon] = line.split(';');
                    return { lat: lat.trim(), lon: lon.trim(), id: Math.random().toString(36).substr(2, 9) };
                });
            setPoints(parsedPoints);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Failed to load start points.');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const text = points
                .filter(p => p.lat && p.lon)
                .map(p => `${p.lat};${p.lon}`)
                .join('\n');
            await window.electronAPI.writeText('startpoints.txt', text);
        } catch (err) {
            console.error(err);
            setError('Failed to save start points.');
        } finally {
            setSaving(false);
        }
    };

    const addPoint = () => {
        setPoints([...points, { lat: '', lon: '', id: Math.random().toString(36).substr(2, 9) }]);
    };

    const removePoint = (id) => {
        setPoints(points.filter(p => p.id !== id));
    };

    const updatePoint = (id, field, value) => {
        setPoints(points.map(p => p.id === id ? { ...p, [field]: value } : p));
    };

    if (loading) return <div className="text-center p-10">Loading start points...</div>;

    return (
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-800/50 backdrop-blur">
                <div>
                    <h2 className="text-2xl font-bold text-white">Start Points</h2>
                    <p className="text-gray-400 text-sm mt-1">Define starting locations (Latitude; Longitude)</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={addPoint}
                        className="px-4 py-2 rounded-lg font-medium bg-gray-700 hover:bg-gray-600 transition-colors text-white"
                    >
                        + Add Point
                    </button>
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
            </div>

            {error && (
                <div className="p-4 bg-red-500/10 border-l-4 border-red-500 text-red-400 m-6">
                    {error}
                </div>
            )}

            <div className="p-6">
                <div className="grid grid-cols-12 gap-4 mb-2 text-xs font-semibold text-gray-500 uppercase px-4">
                    <div className="col-span-5">Latitude</div>
                    <div className="col-span-5">Longitude</div>
                    <div className="col-span-2 text-right">Actions</div>
                </div>
                <div className="space-y-2">
                    {points.map((point) => (
                        <div key={point.id} className="grid grid-cols-12 gap-4 items-center bg-gray-900/50 p-3 rounded-lg border border-gray-800 hover:border-gray-700 transition-colors">
                            <div className="col-span-5">
                                <input
                                    type="text"
                                    value={point.lat}
                                    onChange={(e) => updatePoint(point.id, 'lat', e.target.value)}
                                    placeholder="e.g. 48.18564"
                                    className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                />
                            </div>
                            <div className="col-span-5">
                                <input
                                    type="text"
                                    value={point.lon}
                                    onChange={(e) => updatePoint(point.id, 'lon', e.target.value)}
                                    placeholder="e.g. 16.3746"
                                    className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                />
                            </div>
                            <div className="col-span-2 text-right">
                                <button
                                    onClick={() => removePoint(point.id)}
                                    className="text-red-400 hover:text-red-300 p-2 hover:bg-red-400/10 rounded-lg transition-colors"
                                >
                                    <i className="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default StartPointsEditor;
