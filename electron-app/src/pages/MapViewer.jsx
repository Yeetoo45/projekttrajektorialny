import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issues
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapUpdater = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
};

const MapViewer = () => {
    const [files, setFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [geoJsonData, setGeoJsonData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [center, setCenter] = useState([48.2082, 16.3738]); // Vienna default
    const [zoom, setZoom] = useState(13);

    useEffect(() => {
        loadFiles();
    }, []);

    const loadFiles = async () => {
        try {
            const fileList = await window.electronAPI.listFiles('output');
            // Pokazuj tylko pliki z rozszerzeniem .geojson
            setFiles(fileList.filter(f => f.endsWith('.geojson')));
        } catch (err) {
            console.error(err);
        }
    };

    const selectFile = async (fileName) => {
        try {
            setLoading(true);
            setSelectedFile(fileName);
            const text = await window.electronAPI.readText(`output/${fileName}`);
            const data = JSON.parse(text);
            setGeoJsonData(data);

            // Try to center map on first feature
            if (data.features && data.features.length > 0) {
                const geometry = data.features[0].geometry;
                if (!geometry || !geometry.coordinates) return;

                const firstCoord = geometry.coordinates;
                // GeoJSON is [lon, lat], Leaflet is [lat, lon]
                let lat, lon;

                if (geometry.type === 'Point') {
                    [lon, lat] = firstCoord;
                } else if (geometry.type === 'LineString' || geometry.type === 'MultiPoint') {
                    [lon, lat] = firstCoord[0];
                } else if (geometry.type === 'Polygon' || geometry.type === 'MultiLineString') {
                    [lon, lat] = firstCoord[0][0];
                }

                if (lat !== undefined && lon !== undefined) {
                    setCenter([lat, lon]);
                }
            }
        } catch (err) {
            console.error(err);
            alert('Failed to load GeoJSON');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-[calc(100vh-100px)] gap-6">
            {/* Sidebar List */}
            <div className="w-1/4 bg-gray-800 rounded-xl shadow-lg border border-gray-700 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-gray-700 bg-gray-800/50 backdrop-blur">
                    <h2 className="text-xl font-bold text-white">Generated Maps</h2>
                    <button onClick={loadFiles} className="text-xs text-blue-400 hover:text-blue-300 mt-1">Refresh List</button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {files.length === 0 && <div className="text-gray-500 text-center p-4">No GeoJSON files found in output/</div>}
                    {files.map(file => (
                        <button
                            key={file}
                            onClick={() => selectFile(file)}
                            className={`w-full text-left px-4 py-3 rounded-lg transition-colors text-sm truncate ${selectedFile === file
                                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                                : 'text-gray-300 hover:bg-gray-700'
                                }`}
                            title={file}
                        >
                            {file}
                        </button>
                    ))}
                </div>
            </div>

            {/* Map Area */}
            <div className="flex-1 bg-gray-900 rounded-xl shadow-lg border border-gray-700 overflow-hidden relative z-0">
                <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapUpdater center={center} zoom={zoom} />
                    {geoJsonData && <GeoJSON key={selectedFile} data={geoJsonData} />}
                </MapContainer>
                {loading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-[1000]">
                        <div className="text-white font-bold">Loading Map Data...</div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MapViewer;
