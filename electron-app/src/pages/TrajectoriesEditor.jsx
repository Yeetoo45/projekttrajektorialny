import React, { useState, useEffect } from 'react';
import { parseConfig, stringifyConfig } from '../utils/configParser';

const TrajectoriesEditor = () => {
    const [config, setConfig] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadConfig();
    }, []);

    const loadConfig = async () => {
        try {
            setLoading(true);
            const text = await window.electronAPI.readText('src/main/resources/average_spent_minutes_per_category.txt');
            setConfig(parseConfig(text));
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Failed to load trajectories configuration.');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const text = stringifyConfig(config);
            await window.electronAPI.writeText('src/main/resources/average_spent_minutes_per_category.txt', text);
        } catch (err) {
            console.error(err);
            setError('Failed to save trajectories configuration.');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (key, value) => {
        setConfig(prev => ({ ...prev, [key]: value }));
    };

    if (loading) return <div className="text-center p-10">Loading configuration...</div>;

    return (
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-800/50 backdrop-blur">
                <div>
                    <h2 className="text-2xl font-bold text-white">Trajectories Configuration</h2>
                    <p className="text-gray-400 text-sm mt-1">Average spent minutes per category</p>
                </div>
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
                <div className="p-4 bg-red-500/10 border-l-4 border-red-500 text-red-400 m-6">
                    {error}
                </div>
            )}

            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                {Object.entries(config).map(([key, value]) => (
                    <div key={key} className="group">
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-2 group-hover:text-blue-400 transition-colors">
                            {key.replace(/_/g, ' ')}
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                value={value}
                                onChange={(e) => handleChange(key, e.target.value)}
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                            />
                            <span className="absolute right-4 top-3 text-gray-500 text-sm">min</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TrajectoriesEditor;
