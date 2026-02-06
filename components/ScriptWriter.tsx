import React, { useState } from 'react';
import { generateScript } from '../services/geminiService';
import { GeneratedAsset } from '../types';
import { Loader2 } from 'lucide-react';

interface ScriptWriterProps {
  onAssetGenerated: (asset: GeneratedAsset) => void;
}

export const ScriptWriter: React.FC<ScriptWriterProps> = ({ onAssetGenerated }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    genre: 'Drama',
    setting: 'Santorini at Sunset',
    plot: ''
  });
  const [lastScript, setLastScript] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!formData.title || !formData.plot) return;
    setLoading(true);
    try {
      const asset = await generateScript(formData.title, formData.genre, formData.setting, formData.plot);
      onAssetGenerated(asset);
      setLastScript(asset.content);
    } catch (error) {
      console.error(error);
      alert('Failed to generate script. Please check your API connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Panel */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">Screenplay Generator</h2>
          <p className="text-gray-400">Create compelling scenes rooted in Greek culture and modern storytelling.</p>
        </div>

        <div className="space-y-4 bg-[#181818] p-6 rounded-lg border border-[#333]">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Movie Title</label>
            <input 
              type="text" 
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full bg-[#333] border border-[#444] rounded p-2 text-white focus:outline-none focus:border-[#E50914]"
              placeholder="e.g. The Oracle of Athens"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Genre</label>
                <select 
                  value={formData.genre}
                  onChange={e => setFormData({...formData, genre: e.target.value})}
                  className="w-full bg-[#333] border border-[#444] rounded p-2 text-white focus:outline-none focus:border-[#E50914]"
                >
                  <option>Drama</option>
                  <option>Thriller</option>
                  <option>Mythology/Fantasy</option>
                  <option>Romance</option>
                  <option>Comedy</option>
                  <option>Historical</option>
                </select>
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Setting</label>
                <input 
                  type="text" 
                  value={formData.setting}
                  onChange={e => setFormData({...formData, setting: e.target.value})}
                  className="w-full bg-[#333] border border-[#444] rounded p-2 text-white focus:outline-none focus:border-[#E50914]"
                  placeholder="e.g. Plaka, 1950s"
                />
             </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Plot / Scene Description</label>
            <textarea 
              value={formData.plot}
              onChange={e => setFormData({...formData, plot: e.target.value})}
              className="w-full h-32 bg-[#333] border border-[#444] rounded p-2 text-white focus:outline-none focus:border-[#E50914]"
              placeholder="Describe the scene you want to write..."
            />
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !formData.title || !formData.plot}
            className={`w-full py-3 rounded font-bold flex items-center justify-center gap-2 ${
              loading 
                ? 'bg-[#555] cursor-not-allowed' 
                : 'bg-[#E50914] hover:bg-[#f6121d] text-white'
            }`}
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Generate Screenplay'}
          </button>
        </div>
      </div>

      {/* Output Panel */}
      <div className="h-[600px] bg-[#fff] text-black rounded-sm p-8 overflow-y-auto font-mono text-sm shadow-lg leading-relaxed relative">
        {lastScript ? (
          <whitespace-pre-wrap>
            {lastScript.split('\n').map((line, i) => (
                <div key={i} className={`min-h-[1.5em] ${
                    line.toUpperCase() === line && line.trim().length > 0 && !line.includes(':') 
                    ? 'text-center font-bold mt-4 mb-2' // Character Name or Slugline approx
                    : ''
                }`}>
                    {line}
                </div>
            ))}
          </whitespace-pre-wrap>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 select-none">
            <p className="text-center">Generated script will appear here.<br/>Standard industry format.</p>
          </div>
        )}
      </div>
    </div>
  );
};