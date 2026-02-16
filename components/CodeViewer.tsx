import React from 'react';
import { generateArduinoCode } from '../utils/arduinoCode';
import { Copy, Check } from 'lucide-react';

const CodeViewer: React.FC = () => {
  const [copied, setCopied] = React.useState(false);
  const code = generateArduinoCode();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden">
      <div className="bg-slate-900 p-4 border-b border-slate-700 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-emerald-400">Arduino Sketch (C++)</h2>
          <p className="text-xs text-slate-400">Generated for Arduino Uno + DHT22 + L298N + Relay</p>
        </div>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium transition-colors"
        >
          {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
          {copied ? 'Copied!' : 'Copy Code'}
        </button>
      </div>
      <div className="flex-grow overflow-auto p-4 bg-slate-950">
        <pre className="text-sm font-mono text-slate-300 leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeViewer;
