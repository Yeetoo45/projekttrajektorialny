import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const NavItem = ({ to, icon, label }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    return (
        <Link
            to={to}
            className={`flex items-center px-4 py-3 mb-2 rounded-lg transition-colors ${isActive
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
        >
            <span className="mr-3">{icon}</span>
            <span className="font-medium">{label}</span>
        </Link>
    );
};

const Layout = ({ children }) => {
    return (
        <div className="flex h-screen bg-gray-900 text-white font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col">
                <div className="p-6">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        Trajectory Gen
                    </h1>
                </div>

                <nav className="flex-1 px-4 overflow-y-auto">
                    <div className="mb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Main
                    </div>
                    <NavItem to="/" icon={<i className="fa-solid fa-house"></i>} label="Dashboard" />
                    <NavItem to="/city-setup" icon={<i className="fa-solid fa-city"></i>} label="City Setup" />
                    <NavItem to="/run" icon={<i className="fa-solid fa-play"></i>} label="Run Generator" />
                    <NavItem to="/visualize" icon={<i className="fa-solid fa-map"></i>} label="Visualization" />

                    <div className="mt-8 mb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Configuration
                    </div>
                    <NavItem to="/config" icon={<i className="fa-solid fa-gear"></i>} label="Generator Config" />
                    <NavItem to="/startpoints" icon={<i className="fa-solid fa-location-dot"></i>} label="Start Points" />
                    <NavItem to="/trajectories" icon={<i className="fa-solid fa-chart-line"></i>} label="Trajectories" />
                    <NavItem to="/profiles" icon={<i className="fa-solid fa-users"></i>} label="Profiles" />
                </nav>

                <div className="p-4 border-t border-gray-800 text-xs text-gray-600 text-center">
                    v0.1.0 Alpha
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto bg-gray-900 relative">
                <div className="p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
