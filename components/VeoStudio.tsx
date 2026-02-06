import React, { useState } from 'react';
import { generateMovieClip, generateStoryboardImage } from '../services/geminiService';
import { GeneratedAsset } from '../types';
import { Loader2, Film, Image as ImageIcon, Wand2 } from 'lucide-react';

interface VeoStudioProps {
  onAssetGenerated: (asset: GeneratedAsset) => void;
  apiKeySet: boolean;
  onSetKey: () => void;
}

export const VeoStudio: React.FC<VeoStudioProps> = ({ onAssetGenerated, apiKeySet, onSetKey }) => {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'text-to-video' | 'image-to-video'>('text-to-video');
  const [prompt, setPrompt] = useState('');
  const [aspect, setAspect] = useState<'16:9' | '9:16'>('16:9');
  const [generatedImage, setGeneratedImage] = useState<GeneratedAsset | null>(null);
  const [status, setStatus] = useState<string>('');

  // Handles generating an image first for image-to-video
  const handleGenerateBaseImage = async () => {
    if (!prompt) return;
    setLoading(true);
    setStatus('Generating base storyboard...');
    try {
        const asset = await generateStoryboardImage(prompt);
        setGeneratedImage(asset);
        onAssetGenerated(asset);
        setStatus('');
    } catch (e) {
        console.error(e);
        setStatus('Error generating image');
    } finally {
        setLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!apiKeySet) {
        onSetKey();
        return;
    }
    setLoading(true);
    setStatus('Initializing Veo model...');

    try {
        let finalPrompt = prompt;
        let baseImage = undefined;

        if (mode === 'image-to-video' && generatedImage) {
            baseImage = generatedImage.content;
            finalPrompt = "Animate this scene naturally, cinematic movement.";
        }

        setStatus('Veo is dreaming (this takes about 30-60s)...');
        
        const videoAsset = await generateMovieClip(finalPrompt, aspect, baseImage);
        onAssetGenerated(videoAsset);
        setStatus('Rendering complete!');
    } catch (e: any) {
        console.error(e);
        setStatus(`Error: ${e.message}`);
    } finally {
        setLoading(false);
        // Clear status after 3s
        setTimeout(() => setStatus(''), 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">Veo Video Studio</h2>
        <p className="text-gray-400">Generate high-fidelity video clips using Google's Veo model.</p>
        {!apiKeySet && (
             <div className="mt-4 p-4 bg-red-900/30 border border-red-500/50 rounded inline-block text-red-200 text-sm">
                 Action Required: You must connect a paid account API key to use Veo features.
                 <br/>
                 <button onClick={onSetKey} className="underline font-bold mt-1">Connect Key Now</button>
             </div>
        )}
      </div>

      <div className="bg-[#181818] rounded-xl border border-[#333] overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-[#333]">
            <button 
                onClick={() => setMode('text-to-video')}
                className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-colors ${mode === 'text-to-video' ? 'bg-[#E50914] text-white' : 'hover:bg-[#222] text-gray-400'}`}
            >
                <Film size={18} /> Text to Video
            </button>
            <button 
                onClick={() => setMode('image-to-video')}
                className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-colors ${mode === 'image-to-video' ? 'bg-[#E50914] text-white' : 'hover:bg-[#222] text-gray-400'}`}
            >
                <ImageIcon size={18} /> Image to Video
            </button>
        </div>

        <div className="p-6 space-y-6">
            {/* Prompt Input */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                    {mode === 'text-to-video' ? 'Video Description' : 'Base Image Description'}
                </label>
                <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full h-24 bg-[#333] border border-[#444] rounded p-3 text-white focus:outline-none focus:border-[#E50914]"
                    placeholder={mode === 'text-to-video' 
                        ? "A drone shot flying over the Acropolis at sunrise, cinematic lighting..." 
                        : "Close up of an ancient Greek warrior looking at the horizon..."}
                />
            </div>

            {/* Image Stage for Image-to-Video */}
            {mode === 'image-to-video' && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                         <span className="text-sm text-gray-400">Reference Image</span>
                         {!generatedImage && (
                             <button 
                                onClick={handleGenerateBaseImage}
                                disabled={loading || !prompt}
                                className="text-xs bg-[#333] hover:bg-[#444] px-3 py-1 rounded text-white flex items-center gap-1"
                             >
                                <Wand2 size={12}/> Generate Base Image
                             </button>
                         )}
                    </div>
                    
                    <div className="aspect-video bg-[#111] rounded border border-[#333] flex items-center justify-center relative overflow-hidden group">
                        {generatedImage ? (
                            <img src={generatedImage.content} className="w-full h-full object-cover" alt="Reference" />
                        ) : (
                            <div className="text-gray-600 text-sm">No image generated yet</div>
                        )}
                        {loading && status.includes('storyboard') && (
                            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-white">
                                <Loader2 className="animate-spin mb-2" />
                                <span className="text-xs">{status}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-400 mb-1">Aspect Ratio</label>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setAspect('16:9')}
                            className={`px-4 py-2 rounded text-sm border ${aspect === '16:9' ? 'border-[#E50914] text-[#E50914]' : 'border-[#444] text-gray-400'}`}
                        >
                            16:9 (Landscape)
                        </button>
                        <button 
                            onClick={() => setAspect('9:16')}
                            className={`px-4 py-2 rounded text-sm border ${aspect === '9:16' ? 'border-[#E50914] text-[#E50914]' : 'border-[#444] text-gray-400'}`}
                        >
                            9:16 (Portrait)
                        </button>
                    </div>
                </div>

                <button 
                    onClick={handleGenerateVideo}
                    disabled={loading || !prompt || (mode === 'image-to-video' && !generatedImage)}
                    className={`px-8 py-3 rounded font-bold flex items-center gap-2 ${
                        loading || !prompt || (mode === 'image-to-video' && !generatedImage)
                        ? 'bg-[#444] text-gray-400 cursor-not-allowed' 
                        : 'bg-[#E50914] hover:bg-[#f6121d] text-white shadow-lg shadow-red-900/20'
                    }`}
                >
                    {loading && !status.includes('storyboard') ? <Loader2 className="animate-spin" /> : <Film size={20} />}
                    {loading && !status.includes('storyboard') ? 'Processing...' : 'Generate Clip'}
                </button>
            </div>

            {loading && !status.includes('storyboard') && (
                <div className="text-center text-sm text-[#E50914] animate-pulse">
                    {status}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};