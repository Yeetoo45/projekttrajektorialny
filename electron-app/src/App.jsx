import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import ConfigEditor from './pages/ConfigEditor';
import StartPointsEditor from './pages/StartPointsEditor';
import TrajectoriesEditor from './pages/TrajectoriesEditor';
import ProfilesEditor from './pages/ProfilesEditor';
import RunGenerator from './pages/RunGenerator';
import MapViewer from './pages/MapViewer';
import CitySetup from './pages/CitySetup';

// Placeholder components for now
const Placeholder = ({ title }) => (
  <div className="p-6 bg-gray-800 rounded-xl shadow-lg border border-gray-700">
    <h2 className="text-2xl font-bold mb-4">{title}</h2>
    <p className="text-gray-400">Coming soon...</p>
  </div>
);

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/city-setup" element={<CitySetup />} />
            <Route path="/config" element={<ConfigEditor />} />
            <Route path="/run" element={<RunGenerator />} />
            <Route path="/visualize" element={<MapViewer />} />
            <Route path="/startpoints" element={<StartPointsEditor />} />
            <Route path="/trajectories" element={<TrajectoriesEditor />} />
            <Route path="/profiles" element={<ProfilesEditor />} />
          </Routes>
        </Layout>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
