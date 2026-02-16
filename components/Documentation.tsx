import React from 'react';

const Documentation: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 p-6 bg-slate-800 rounded-xl border border-slate-700 shadow-lg">
      
      <section>
        <h2 className="text-2xl font-bold text-emerald-400 mb-4">Project Logic & Mathematics</h2>
        
        <p className="text-slate-300 mb-4">
          The core of this Bio-Regulated Greenhouse is the "Inference Engine", which moves beyond simple "IF temp > X THEN fan ON" logic. 
          Instead, it uses Vapor Pressure Deficit (VPD) and Sensor Fusion to determine the actual physiological stress of the plant.
        </p>
      </section>

      <section className="bg-slate-900 p-6 rounded-lg border border-slate-600">
        <h3 className="text-xl font-bold text-blue-400 mb-3">1. Vapor Pressure Deficit (VPD)</h3>
        <p className="text-slate-400 text-sm mb-4">
          VPD is the difference between the moisture in the air and how much moisture the air can hold when saturated. It drives transpiration.
        </p>
        <div className="font-mono bg-black/50 p-4 rounded text-green-300 text-sm overflow-x-auto">
          <p>SVP (Sat. Vapor Pressure) = 0.6108 * exp((17.27 * T) / (T + 237.3))</p>
          <p>AVP (Actual Vapor Pressure) = SVP * (Humidity / 100)</p>
          <p className="font-bold mt-2">VPD = SVP - AVP</p>
        </div>
        <ul className="list-disc list-inside text-slate-400 text-sm mt-4 space-y-1">
          <li><strong>Low VPD (&lt; 0.4 kPa):</strong> Air is too moist. Transpiration stops. Mold risk.</li>
          <li><strong>Ideal VPD (0.8 - 1.2 kPa):</strong> Optimal growth for Lettuce/Arugula.</li>
          <li><strong>High VPD (&gt; 1.6 kPa):</strong> Air is too dry. Plant closes stomata to save water (Stress).</li>
        </ul>
      </section>

      <section className="bg-slate-900 p-6 rounded-lg border border-slate-600">
        <h3 className="text-xl font-bold text-yellow-400 mb-3">2. Sensor Fusion (Stress Score)</h3>
        <p className="text-slate-400 text-sm mb-4">
          We calculate a normalized stress score (0-100) by fusing inputs.
        </p>
        <div className="font-mono bg-black/50 p-4 rounded text-yellow-200 text-sm overflow-x-auto">
          <p>Stress = (Temp_Dev * 0.4) + (VPD_Dev * 0.3) + (Moisture_Deficit * 0.3)</p>
          <p className="mt-2 text-slate-500">// If Light is extremely high, multiply final stress by 1.2x</p>
        </div>
      </section>

      <section className="bg-slate-900 p-6 rounded-lg border border-slate-600">
        <h3 className="text-xl font-bold text-purple-400 mb-3">3. Predictive Shading (Derivative Control)</h3>
        <p className="text-slate-400 text-sm mb-4">
          To prevent bolting, we don't wait for the temperature to hit a threshold. We monitor the <strong>Rate of Change (dT/dt)</strong>.
        </p>
        <div className="font-mono bg-black/50 p-4 rounded text-purple-200 text-sm">
          <p>Rate_Change = Current_Temp - Prev_Temp</p>
          <p>IF (Rate_Change &gt; 0.5°C per cycle) THEN PWM = MAX</p>
        </div>
        <p className="text-slate-400 text-sm mt-2">
          This allows the L298N driver to deploy the shade curtain <em>before</em> the plant reaches critical heat stress.
        </p>
      </section>

    </div>
  );
};

export default Documentation;