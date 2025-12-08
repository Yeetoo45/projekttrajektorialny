import React from 'react';
import { Link } from 'react-router-dom';

const Card = ({ title, description, to, icon, color }) => (
    <Link to={to} className="block group">
        <div className={`h-full p-6 rounded-2xl bg-gray-800 border border-gray-700 hover:border-${color}-500 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl`}>
            <div className={`w-12 h-12 rounded-lg bg-${color}-500/20 flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-2 text-white group-hover:text-blue-400 transition-colors">{title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
        </div>
    </Link>
);

const Home = () => {
    return (
        <div className="space-y-8">
            <div className="text-center py-10">
                <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent animate-gradient">
                    Trajectory Generator
                </h1>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                    Advanced tool for generating and analyzing mobility trajectories.
                    Configure parameters, run simulations, and visualize results.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card
                    title="Generator Config"
                    description="Configure simulation parameters like speed, POIs, and time spent."
                    to="/config"
                    icon={<i className="fa-solid fa-gear"></i>}
                    color="blue"
                />
                <Card
                    title="Run Generator"
                    description="Execute the Java backend to generate new trajectory datasets."
                    to="/run"
                    icon={<i className="fa-solid fa-play"></i>}
                    color="green"
                />
                <Card
                    title="Visualization"
                    description="Interactive map view of generated trajectories and POIs."
                    to="/visualize"
                    icon={<i className="fa-solid fa-map"></i>}
                    color="purple"
                />
                <Card
                    title="Start Points"
                    description="Define starting locations for the generated trajectories."
                    to="/startpoints"
                    icon={<i className="fa-solid fa-location-dot"></i>}
                    color="red"
                />
                <Card
                    title="Profiles"
                    description="Manage user profiles and behavioral patterns."
                    to="/profiles"
                    icon={<i className="fa-solid fa-users"></i>}
                    color="yellow"
                />
                <Card
                    title="Trajectories"
                    description="Fine-tune trajectory generation rules and constraints."
                    to="/trajectories"
                    icon={<i className="fa-solid fa-chart-line"></i>}
                    color="indigo"
                />
            </div>
        </div>
    );
};

export default Home;
