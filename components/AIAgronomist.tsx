import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { SensorReadings, CalculatedMetrics } from '../types';
import { Bot, Sparkles, Loader2 } from 'lucide-react';

interface AIAgronomistProps {
  readings: SensorReadings;
  metrics: CalculatedMetrics;
}

const AIAgronomist: React.FC<AIAgronomistProps> = ({ readings, metrics }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeConditions = async () => {
    if (!process.env.API_KEY) {
      setError("API Key not found in environment.");
      return;
    }
    
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `
        You are an expert AI Agronomist for a high-tech greenhouse growing Lettuce and Arugula.
        Analyze the following telemetry data:
        - Temperature: ${readings.temperature}°C
        - Humidity: ${readings.humidity}%
        - VPD: ${metrics.vpd.toFixed(2)} kPa
        - Light Level: ${readings.lightLevel}%
        - Soil Moisture: ${readings.soilMoisture}%
        - Calculated Stress Score: ${metrics.stressScore.toFixed(0)}/100
        
        Provide a concise, professional status report (max 3 sentences) and one actionable recommendation to optimize growth or prevent bolting.
        Tone: Scientific but practical.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setAnalysis(response.text || "No analysis generated.");
    } catch (err) {
      setError("Failed to consult AI Agronomist.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg mt-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-indigo-400">
          <Bot size={24} /> AI Agronomist Insights
        </h2>
        <button
          onClick={analyzeConditions}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 rounded-lg text-sm font-bold transition-all"
        >
          {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
          {loading ? 'Analyzing...' : 'Analyze Conditions'}
        </button>
      </div>

      <div className="bg-slate-900 rounded-lg p-4 min-h-[100px] border border-slate-700">
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {analysis ? (
          <p className="text-slate-200 leading-relaxed text-sm animate-in fade-in duration-500">
            {analysis}
          </p>
        ) : (
          !loading && <p className="text-slate-600 text-sm italic">Click "Analyze Conditions" to get real-time feedback from Gemini 3 Flash on the current simulation state.</p>
        )}
      </div>
    </div>
  );
};

export default AIAgronomist;
