import React from 'react';
import { SensorReadings, CalculatedMetrics } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Thermometer, Droplets, Sun, Wind, Activity, Zap, AlertTriangle, Users } from 'lucide-react';

interface DashboardProps {
  readings: SensorReadings;
  metrics: CalculatedMetrics;
  onSensorChange: (key: keyof SensorReadings, value: number) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ readings, metrics, onSensorChange }) => {
  
  const getStressColor = (score: number) => {
    if (score < 30) return '#4ade80'; // green-400
    if (score < 60) return '#facc15'; // yellow-400
    return '#f87171'; // red-400
  };

  const chartData = [
    { name: 'Temp (°C)', value: readings.temperature, max: 50, color: '#f87171' },
    { name: 'Hum (%)', value: readings.humidity, max: 100, color: '#60a5fa' },
    { name: 'Light (%)', value: readings.lightLevel, max: 100, color: '#facc15' },
    { name: 'Soil (%)', value: readings.soilMoisture, max: 100, color: '#4ade80' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left Column: Sensors & Team Info */}
      <div className="space-y-6">
        
        {/* Sensor Input Panel */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-emerald-400">
            <Activity size={24} /> Sensor Simulation
          </h2>
          
          <div className="space-y-6">
            {/* Temperature */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="flex items-center gap-2 text-slate-300">
                  <Thermometer size={16} /> Temperature (DHT22)
                </label>
                <span className="font-mono text-emerald-300">{readings.temperature.toFixed(1)}°C</span>
              </div>
              <input 
                type="range" min="-10" max="50" step="0.5"
                value={readings.temperature}
                onChange={(e) => onSensorChange('temperature', parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            {/* Humidity */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="flex items-center gap-2 text-slate-300">
                  <Wind size={16} /> Humidity (DHT22)
                </label>
                <span className="font-mono text-blue-300">{readings.humidity.toFixed(1)}%</span>
              </div>
              <input 
                type="range" min="0" max="100" step="1"
                value={readings.humidity}
                onChange={(e) => onSensorChange('humidity', parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Light */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="flex items-center gap-2 text-slate-300">
                  <Sun size={16} /> Light Intensity (LDR)
                </label>
                <span className="font-mono text-yellow-300">{readings.lightLevel}%</span>
              </div>
              <input 
                type="range" min="0" max="100" step="1"
                value={readings.lightLevel}
                onChange={(e) => onSensorChange('lightLevel', parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
              />
            </div>

            {/* Soil Moisture */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="flex items-center gap-2 text-slate-300">
                  <Droplets size={16} /> Soil Moisture
                </label>
                <span className="font-mono text-green-300">{readings.soilMoisture}%</span>
              </div>
              <input 
                type="range" min="0" max="100" step="1"
                value={readings.soilMoisture}
                onChange={(e) => onSensorChange('soilMoisture', parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-green-500"
              />
            </div>
          </div>
        </div>

        {/* Team Information Panel */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
            <Users size={24} className="text-emerald-400" /> Team 22208
          </h2>
          <div className="space-y-3">
            <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Capstone Members</div>
            <ul className="space-y-2">
               {[
                 "Mohamed Walid",
                 "Karim Mohamed Nady",
                 "Karim Mouris",
                 "Mohamed Hamdy"
               ].map((member, i) => (
                 <li key={i} className="flex items-center gap-3 text-slate-300 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                    <span className="font-medium">{member}</span>
                 </li>
               ))}
            </ul>
          </div>
        </div>

      </div>

      {/* Real-time Metrics */}
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg lg:col-span-2 flex flex-col">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-blue-400">
          <Zap size={24} /> Inference Engine Output
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* VPD Card */}
          <div className="bg-slate-900 p-4 rounded-lg border border-slate-600">
            <h3 className="text-slate-400 text-sm uppercase font-bold mb-1">Vapor Pressure Deficit</h3>
            <div className="flex items-end gap-2">
              <span className={`text-4xl font-mono font-bold ${metrics.vpd >= 0.8 && metrics.vpd <= 1.2 ? 'text-green-400' : 'text-orange-400'}`}>
                {metrics.vpd.toFixed(2)}
              </span>
              <span className="text-slate-500 mb-1">kPa</span>
            </div>
            <div className="text-xs text-slate-500 mt-2">Optimal: 0.8 - 1.2 kPa</div>
          </div>

          {/* Stress Score Card */}
          <div className="bg-slate-900 p-4 rounded-lg border border-slate-600">
            <h3 className="text-slate-400 text-sm uppercase font-bold mb-1">Plant Stress Score</h3>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-mono font-bold" style={{ color: getStressColor(metrics.stressScore) }}>
                {metrics.stressScore.toFixed(0)}
              </span>
              <span className="text-slate-500 mb-1">/ 100</span>
            </div>
            <div className="text-xs text-slate-500 mt-2">Fusion of VPD, Temp, Light</div>
          </div>
        </div>

        {/* Actuators State */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {/* Motor Driver */}
           <div className={`p-4 rounded-lg border transition-all ${metrics.shadingPwm > 0 ? 'bg-indigo-900/30 border-indigo-500' : 'bg-slate-900 border-slate-700'}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-slate-200">Shading Motor (L298N)</span>
                <span className={`px-2 py-1 text-xs rounded font-bold ${metrics.shadingPwm > 0 ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                  {metrics.shadingPwm > 0 ? 'ACTIVE' : 'IDLE'}
                </span>
              </div>
              <div className="text-sm text-slate-400">PWM Speed: {metrics.shadingPwm} / 255</div>
              <div className="w-full bg-slate-700 h-1.5 mt-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${(metrics.shadingPwm / 255) * 100}%` }}></div>
              </div>
           </div>

           {/* Relay Pump */}
           <div className={`p-4 rounded-lg border transition-all ${metrics.pumpStatus ? 'bg-cyan-900/30 border-cyan-500' : 'bg-slate-900 border-slate-700'}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-slate-200">Irrigation Pump (Relay)</span>
                <span className={`px-2 py-1 text-xs rounded font-bold ${metrics.pumpStatus ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                  {metrics.pumpStatus ? 'ON' : 'OFF'}
                </span>
              </div>
              <div className="text-sm text-slate-400">
                {metrics.pumpStatus ? 'Watering active due to low moisture/high VPD.' : 'Moisture levels adequate.'}
              </div>
           </div>
        </div>

        {/* Alerts */}
        {metrics.alert && (
          <div className="mt-6 bg-red-900/50 border border-red-500 p-4 rounded-lg flex items-center gap-3 text-red-200 animate-pulse">
            <AlertTriangle />
            <span className="font-bold">{metrics.alert}</span>
          </div>
        )}

        {/* Live Chart */}
        <div className="mt-6 flex-grow min-h-[200px]">
          <h3 className="text-sm font-bold text-slate-400 mb-4">Sensor Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} layout="vertical">
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis dataKey="name" type="category" width={80} tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }} 
                cursor={{fill: 'transparent'}}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;